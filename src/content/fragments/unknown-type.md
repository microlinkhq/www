A `type` that does not exist fails the request with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery), and the answer lists the valid ones. This is the answer to `type: 'prices'`:

```json
{
  "status": "fail",
  "code": "EINVALQUERY",
  "more": "https://microlink.io/einvalquery",
  "message": "The request has been not processed. See the errors above to know why.",
  "data": {
    "data.price.type": "The `data.price.type` query parameter `prices` is not a type. Use one of `audio`, `author`, `auto`, `boolean`, `date`, `description`, `email`, `enum`, `image`, `ip`, `lang`, `logo`, `number`, `object`, `pattern`, `phone`, `price`, `publisher`, `range`, `regexp`, `string`, `title`, `url`, `video`."
  }
}
```
