import bcrypt from "bcryptjs"
import {
  AUTH_SESSION_COOKIE,
  AUTH_SESSION_MAX_AGE_MS,
  createAuthSession,
  verifyAuthSession,
} from "../services/authSession.service.js"
import {
  GUEST_SESSION_COOKIE,
  verifyGuestSession,
} from "../services/guestSession.service.js"
import { verifyGoogleIdentityToken } from "../services/googleAuth.service.js"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_MIN_LENGTH = 12
const PASSWORD_MAX_BYTES = 72

function getGoogleAccount(payload) {
  const email =
    typeof payload?.email === "string" ? payload.email.trim().toLowerCase() : ""
  const googleSubject = typeof payload?.sub === "string" ? payload.sub : ""
  const name = typeof payload?.name === "string" ? payload.name.trim() : ""
  const emailName = email.split("@")[0]
  const displayName =
    name.length >= 2
      ? name.slice(0, 80)
      : emailName.length >= 2
        ? emailName.slice(0, 80)
        : "Google User"
  let profilePicture = ""
  if (
    typeof payload?.picture === "string" &&
    payload.picture.length <= 2048
  ) {
    try {
      const pictureUrl = new URL(payload.picture)
      if (pictureUrl.protocol === "https:") {
        profilePicture = pictureUrl.toString()
      }
    } catch {
      profilePicture = ""
    }
  }

  if (
    payload?.email_verified !== true ||
    !EMAIL_PATTERN.test(email) ||
    email.length > 254 ||
    !googleSubject ||
    googleSubject.length > 255 ||
    !displayName
  ) {
    return null
  }
  return { email, googleSubject, displayName, profilePicture }
}

async function findOrCreateGoogleUser(userModel, googleAccount) {
  let user = await userModel
    .findOne({ googleSubject: googleAccount.googleSubject })
    .select("+googleSubject tokenVersion")
  if (user) return user

  user = await userModel
    .findOne({ email: googleAccount.email })
    .select("+googleSubject tokenVersion")
  if (user) return null

  try {
    return await userModel.create(googleAccount)
  } catch (error) {
    if (error.code !== 11000) throw error
    user = await userModel
      .findOne({ googleSubject: googleAccount.googleSubject })
      .select("+googleSubject tokenVersion")
    if (user) return user

    user = await userModel.findOne({ email: googleAccount.email })
    if (user) return null
    throw error
  }
}

function getGuestSessionId(req, secret) {
  const cookie = (req.get("cookie") ?? "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${GUEST_SESSION_COOKIE}=`))
  if (!cookie) return null
  try {
    return verifyGuestSession(
      decodeURIComponent(cookie.slice(GUEST_SESSION_COOKIE.length + 1)),
      secret,
    ).sessionId
  } catch {
    return null
  }
}

function getPublicUser(user) {
  return {
    id: user._id.toString(),
    displayName: user.displayName,
    email: user.email,
    profilePicture: user.profilePicture ?? "",
    createdAt: user.createdAt,
  }
}

function setAuthCookie(res, config, user) {
  const session = createAuthSession(
    user._id.toString(),
    config.authSessionSecret,
    user.tokenVersion ?? 0,
  )
  res.cookie(AUTH_SESSION_COOKIE, session.token, {
    httpOnly: true,
    secure: Boolean(config.cookieSecure),
    sameSite: config.cookieSameSite ?? "lax",
    path: "/api/v1",
    maxAge: AUTH_SESSION_MAX_AGE_MS,
  })
}

async function claimGuestImages(req, userId, config, imageModel) {
  const sessionId = getGuestSessionId(req, config.uploadSessionSecret)
  if (!sessionId) return
  await imageModel.updateMany(
    {
      ownerSessionId: sessionId,
      ownerUserId: { $exists: false },
      expiresAt: { $gt: new Date() },
    },
    {
      $set: { ownerUserId: userId },
      $unset: { expiresAt: 1 },
    },
  )
}

function getRegistrationData(body) {
  const displayName =
    typeof body?.displayName === "string" ? body.displayName.trim() : ""
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  const password = typeof body?.password === "string" ? body.password : ""
  if (
    displayName.length < 2 ||
    displayName.length > 80 ||
    email.length > 254 ||
    !EMAIL_PATTERN.test(email) ||
    password.length < PASSWORD_MIN_LENGTH ||
    Buffer.byteLength(password, "utf8") > PASSWORD_MAX_BYTES
  ) {
    return null
  }
  return { displayName, email, password }
}

export function createAuthController(
  config,
  userModel,
  imageModel,
  verifyGoogleToken = verifyGoogleIdentityToken,
) {
  return {
    async register(req, res) {
      const registration = getRegistrationData(req.body)
      if (!registration) {
        return res.status(400).json({
          error:
            "Enter a name, valid email, and a password of at least 12 characters (maximum 72 UTF-8 bytes).",
        })
      }

      let user
      try {
        user = await userModel.create({
          displayName: registration.displayName,
          email: registration.email,
          passwordHash: await bcrypt.hash(registration.password, 12),
        })
      } catch (error) {
        if (error.code === 11000) {
          return res.status(409).json({ error: "An account with this email already exists." })
        }
        throw error
      }

      await claimGuestImages(req, user._id, config, imageModel)
      setAuthCookie(res, config, user)
      res.status(201).json({ user: getPublicUser(user) })
    },

    async login(req, res) {
      const email =
        typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : ""
      const password = typeof req.body?.password === "string" ? req.body.password : ""
      if (!EMAIL_PATTERN.test(email) || !password || Buffer.byteLength(password, "utf8") > PASSWORD_MAX_BYTES) {
        return res.status(401).json({ error: "Email or password is incorrect." })
      }

      const user = await userModel
        .findOne({ email })
        .select("+passwordHash tokenVersion")
      if (
        !user?.passwordHash ||
        !(await bcrypt.compare(password, user.passwordHash))
      ) {
        return res.status(401).json({ error: "Email or password is incorrect." })
      }

      await claimGuestImages(req, user._id, config, imageModel)
      setAuthCookie(res, config, user)
      res.json({ user: getPublicUser(user) })
    },

    async googleLogin(req, res) {
      if (!config.googleClientId) {
        return res.status(503).json({
          error: "Google sign-in is not configured for this application.",
        })
      }
      const credential =
        typeof req.body?.credential === "string" ? req.body.credential.trim() : ""
      if (!credential || credential.length > 16_384) {
        return res.status(400).json({ error: "A valid Google credential is required." })
      }

      let identity
      try {
        identity = await verifyGoogleToken(credential, config.googleClientId)
      } catch {
        return res.status(401).json({ error: "Google sign-in could not be verified." })
      }
      const googleAccount = getGoogleAccount(identity)
      if (!googleAccount) {
        return res.status(401).json({
          error: "Google did not provide a verified email address.",
        })
      }

      const user = await findOrCreateGoogleUser(userModel, googleAccount)
      if (!user) {
        return res.status(409).json({
          error: "An account with this email already exists. Sign in with email first.",
          code: "ACCOUNT_LINK_REQUIRED",
        })
      }
      await claimGuestImages(req, user._id, config, imageModel)
      setAuthCookie(res, config, user)
      res.json({ user: getPublicUser(user) })
    },

    async logout(req, res) {
      const authCookie = (req.get("cookie") ?? "")
        .split(";")
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${AUTH_SESSION_COOKIE}=`))
      if (authCookie) {
        let session = null
        try {
          session = verifyAuthSession(
            decodeURIComponent(authCookie.slice(AUTH_SESSION_COOKIE.length + 1)),
            config.authSessionSecret,
          )
        } catch {
          session = null
        }
        if (session) {
          await userModel.findByIdAndUpdate(
            session.userId,
            { $inc: { tokenVersion: 1 } },
            { new: true },
          )
        }
      }
      res.clearCookie(AUTH_SESSION_COOKIE, {
        httpOnly: true,
        secure: Boolean(config.cookieSecure),
        sameSite: config.cookieSameSite ?? "lax",
        path: "/api/v1",
      })
      res.status(204).end()
    },

    async session(req, res) {
      const authCookie = (req.get("cookie") ?? "")
        .split(";")
        .map((part) => part.trim())
        .find((part) => part.startsWith(`${AUTH_SESSION_COOKIE}=`))
      if (!authCookie) {
        return res.json({ user: null })
      }

      let session
      try {
        session = verifyAuthSession(
          decodeURIComponent(authCookie.slice(AUTH_SESSION_COOKIE.length + 1)),
          config.authSessionSecret,
        )
      } catch {
        return res.json({ user: null })
      }

      const user = await userModel
        .findById(session.userId)
        .select("displayName email profilePicture tokenVersion createdAt")
      if (!user || (user.tokenVersion ?? 0) !== session.tokenVersion) {
        return res.json({ user: null })
      }

      return res.json({ user: getPublicUser(user) })
    },

    async me(req, res) {
      const user = await userModel.findById(req.authUserId)
      if (!user) {
        return res.status(404).json({ error: "User profile not found." })
      }
      res.json({ user: getPublicUser(user) })
    },

    async dashboard(req, res) {
      const [user, imageCount] = await Promise.all([
        userModel.findById(req.authUserId),
        imageModel.countDocuments({ ownerUserId: req.authUserId }),
      ])
      if (!user) {
        return res.status(404).json({ error: "User profile not found." })
      }
      res.json({ user: getPublicUser(user), imageCount })
    },

    async updateProfile(req, res) {
      const displayName =
        typeof req.body?.displayName === "string" ? req.body.displayName.trim() : ""
      if (displayName.length < 2 || displayName.length > 80) {
        return res
          .status(400)
          .json({ error: "Your name must be between 2 and 80 characters." })
      }

      const user = await userModel.findByIdAndUpdate(
        req.authUserId,
        { $set: { displayName } },
        { new: true, runValidators: true },
      )
      if (!user) {
        return res.status(404).json({ error: "User profile not found." })
      }
      res.json({ user: getPublicUser(user) })
    },
  }
}
