import assert from "node:assert/strict"
import test from "node:test"
import { removeImageBackground } from "./backgroundRemoval.service.js"

const BRIA_ENDPOINT =
  "https://engine.prod.bria-api.com/v2/image/edit/remove_background"

test("Bria receives the verified image URL and returns a PNG", async () => {
  const requests = []
  const image = Buffer.from([137, 80, 78, 71])
  const result = await removeImageBackground({
    imageUrl: "https://res.cloudinary.com/test-cloud/image/upload/original.png",
    apiToken: "test-bria-api-token",
    fetchImpl: async (url, options) => {
      requests.push({ url: String(url), options })
      if (url === BRIA_ENDPOINT) {
        return new Response(
          JSON.stringify({
            result: { image_url: "https://cdn.bria.ai/cutout.png" },
          }),
          { headers: { "Content-Type": "application/json" } },
        )
      }

      return new Response(image, {
        headers: { "Content-Type": "image/png" },
      })
    },
  })

  assert.equal(requests.length, 2)
  assert.equal(requests[0].url, BRIA_ENDPOINT)
  assert.equal(requests[0].options.method, "POST")
  assert.equal(requests[0].options.headers.api_token, "test-bria-api-token")
  assert.equal(requests[0].options.headers["Content-Type"], "application/json")
  assert.deepEqual(JSON.parse(requests[0].options.body), {
    image: "https://res.cloudinary.com/test-cloud/image/upload/original.png",
    model: "RMBG3",
    sync: true,
  })
  assert.equal(requests[1].url, "https://cdn.bria.ai/cutout.png")
  assert.equal(requests[1].options.headers, undefined)
  assert.deepEqual(result, image)
})

test("background removal reports missing API configuration", async () => {
  await assert.rejects(
    removeImageBackground({
      imageUrl: "https://res.cloudinary.com/test-cloud/image/upload/original.png",
      apiKey: "",
    }),
    {
      statusCode: 503,
      message: /BRIA_API_TOKEN/,
    },
  )
})

test("background removal reports Bria error status and provider details", async () => {
  await assert.rejects(
    removeImageBackground({
      imageUrl: "https://res.cloudinary.com/test-cloud/image/upload/original.png",
      apiToken: "test-bria-api-token",
      fetchImpl: async () =>
        new Response(
          JSON.stringify({
            error: {
              message: "Access forbidden",
              details: "The token is not authorized for this endpoint.",
            },
          }),
          {
            status: 403,
            headers: { "Content-Type": "application/json" },
          },
        ),
    }),
    (error) => {
      assert.equal(error.statusCode, 502)
      assert.equal(error.providerStatusCode, 403)
      assert.match(error.message, /Access forbidden/)
      assert.match(error.providerResponseBody, /not authorized/)
      assert.doesNotMatch(error.providerResponseBody, /test-bria-api-token/)
      return true
    },
  )
})
