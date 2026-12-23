import { createThumbnail } from 'components/patterns/Tools/history/thumbnail'

export const createHistoryEntry = async ({
  assets,
  details,
  settings,
  id = String(Date.now()),
  thumbnailArgs = []
}) => {
  const thumbnail = assets.screenshot
    ? await createThumbnail(assets.screenshot.url, ...thumbnailArgs)
    : null

  return {
    id,
    createdAt: Date.now(),
    ...assets,
    thumbnail,
    ...details,
    settings
  }
}
