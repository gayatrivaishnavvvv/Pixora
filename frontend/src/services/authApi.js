import axios from "axios"
import { API_BASE_URL } from "./apiConfig"
const requestConfig = {
  withCredentials: true,
  headers: { "X-Pixora-Request": "1" },
}

export async function registerAccount({ displayName, email, password }) {
  const { data } = await axios.post(
    `${API_BASE_URL}/auth/register`,
    { displayName, email, password },
    requestConfig,
  )
  return data.user
}

export async function loginAccount({ email, password }) {
  const { data } = await axios.post(
    `${API_BASE_URL}/auth/login`,
    { email, password },
    requestConfig,
  )
  return data.user
}

export async function googleLoginAccount(credential) {
  const { data } = await axios.post(
    `${API_BASE_URL}/auth/google`,
    { credential },
    requestConfig,
  )
  return data.user
}

export async function logoutAccount() {
  await axios.post(`${API_BASE_URL}/auth/logout`, {}, requestConfig)
}

export async function getCurrentUser() {
  const { data } = await axios.get(`${API_BASE_URL}/auth/session`, requestConfig)
  return data.user ?? null
}

export async function getUserDashboard() {
  const { data } = await axios.get(`${API_BASE_URL}/auth/dashboard`, requestConfig)
  return data
}

export async function saveUserProfile(displayName) {
  const { data } = await axios.patch(
    `${API_BASE_URL}/auth/profile`,
    { displayName },
    requestConfig,
  )
  return data.user
}

export function getAccountErrorMessage(error, fallback) {
  if (error?.code === "ERR_NETWORK") {
    return "Could not connect to Pixora. Check your internet connection and try again."
  }

  const status = error?.response?.status
  if (status === 400) return "Please check your account information and try again."
  if (status === 401) return "Your session expired. Sign in again to continue."
  if (status === 429) return "Too many requests. Wait a moment, then try again."
  if (status >= 500) return "Your account request could not be completed. Please try again."
  return fallback
}
