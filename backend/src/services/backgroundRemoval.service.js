const BRIA_ENDPOINT =
  "https://engine.prod.bria-api.com/v2/image/edit/remove_background"
const MAX_PROVIDER_ERROR_LENGTH = 1500

function getProviderErrorMessage(responseBody) {
  try {
    const payload = JSON.parse(responseBody)
    const message = payload?.error?.message
    const details = payload?.error?.details
    return [message, details]
      .filter((value) => typeof value === "string" && value.trim())
      .join(": ")
  } catch {
    return responseBody
  }
}

export async function removeImageBackground({
  imageUrl,
  apiToken,
  fetchImpl = fetch,
}) {
  if (!apiToken) {
    const error = new Error(
      "Background removal is not configured. Add BRIA_API_TOKEN to backend/.env and restart the API.",
    )
    error.statusCode = 503
    throw error
  }

  let response
  try {
    response = await fetchImpl(BRIA_ENDPOINT, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        api_token: apiToken,
      },
      body: JSON.stringify({
        image: imageUrl,
        model: "RMBG3",
        sync: true,
      }),
      signal: AbortSignal.timeout(60_000),
    })
  } catch (cause) {
    const error = new Error(
      cause.name === "TimeoutError"
        ? "The background-removal provider timed out. Try again."
        : "Could not connect to the background-removal provider. Try again later.",
      { cause },
    )
    error.statusCode = cause.name === "TimeoutError" ? 504 : 502
    throw error
  }

  if (!response.ok) {
    let responseBody
    try {
      responseBody = await response.text()
    } catch (cause) {
      const error = new Error(
        "Could not read the background-removal provider's error response.",
        { cause },
      )
      error.statusCode = 502
      error.providerStatusCode = response.status
      throw error
    }

    const safeResponseBody = responseBody
      .split(apiToken)
      .join("[REDACTED]")
      .slice(0, MAX_PROVIDER_ERROR_LENGTH)
    const providerMessage = getProviderErrorMessage(safeResponseBody).slice(0, 600)
    const error = new Error(
      providerMessage
        ? `Bria background removal failed: ${providerMessage}`
        : "The background-removal provider rejected the request.",
    )
    error.statusCode =
      response.status === 415 || response.status === 422
        ? 422
        : response.status === 429
          ? 429
          : 502
    error.providerStatusCode = response.status
    error.providerResponseBody = safeResponseBody
    throw error
  }

  let result
  try {
    result = await response.json()
  } catch (cause) {
    const error = new Error(
      "The background-removal provider returned an invalid response.",
      { cause },
    )
    error.statusCode = 502
    throw error
  }

  let resultUrl
  try {
    resultUrl = new URL(result?.result?.image_url)
  } catch (cause) {
    const error = new Error(
      "The background-removal provider did not return a processed image URL.",
      { cause },
    )
    error.statusCode = 502
    throw error
  }
  if (resultUrl.protocol !== "https:") {
    const error = new Error(
      "The background-removal provider returned an invalid image URL.",
    )
    error.statusCode = 502
    throw error
  }

  let imageResponse
  try {
    imageResponse = await fetchImpl(resultUrl, {
      signal: AbortSignal.timeout(60_000),
    })
  } catch (cause) {
    const error = new Error(
      cause.name === "TimeoutError"
        ? "Downloading the processed image timed out. Try again."
        : "Could not download the processed image. Try again later.",
      { cause },
    )
    error.statusCode = cause.name === "TimeoutError" ? 504 : 502
    throw error
  }

  if (!imageResponse.ok) {
    const error = new Error(
      "The background-removal provider could not deliver the processed image.",
    )
    error.statusCode = 502
    throw error
  }

  const contentType = imageResponse.headers.get("content-type")?.split(";")[0]
  if (contentType !== "image/png") {
    const error = new Error("The background-removal provider returned an invalid image.")
    error.statusCode = 502
    throw error
  }

  const image = Buffer.from(await imageResponse.arrayBuffer())
  if (image.length === 0) {
    const error = new Error(
      "The background-removal provider returned an empty image.",
    )
    error.statusCode = 502
    throw error
  }

  return image
}
