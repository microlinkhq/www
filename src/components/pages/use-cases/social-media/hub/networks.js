export const NETWORKS = [
  {
    name: 'Instagram',
    accent: 'pink7',
    toolHref: '/tools/embed-url/instagram',
    toolLabel: 'Instagram embed code',
    targets: [
      {
        kind: 'Post and Reel',
        returns:
          'Author, date, caption, like and comment counts, image, embed code and a screenshot.',
        missing: 'The video file of a Reel and the other images of a carousel.'
      },
      {
        kind: 'Profile',
        returns: 'Name, follower, following and post counts, and the avatar.',
        missing: 'The grid of posts.'
      }
    ]
  },
  {
    name: 'X (Twitter)',
    accent: 'gray9',
    toolHref: '/tools/embed-url/twitter-or-x',
    toolLabel: 'Tweet embed code',
    targets: [
      {
        kind: 'Post',
        returns:
          'Text, author, date, image, the MP4 video file, embed code and a clean screenshot in light or dark mode.',
        missing: 'Replies, search results and live broadcasts.'
      },
      {
        kind: 'Profile',
        returns: 'Name, bio and avatar.',
        missing: 'The timeline and the follower count.'
      }
    ]
  },
  {
    name: 'YouTube',
    accent: 'red7',
    toolHref: '/tools/embed-url/youtube',
    toolLabel: 'YouTube embed code',
    targets: [
      {
        kind: 'Video and Short',
        returns:
          'Title, description, channel, date, thumbnail, embed player, a screenshot and the caption transcript as Markdown.',
        missing: 'The video and audio files.'
      },
      {
        kind: 'Channel',
        returns: 'Name, description and avatar.',
        missing: 'The list of videos.'
      }
    ]
  },
  {
    name: 'TikTok',
    accent: 'cyan8',
    toolHref: '/tools/embed-url/tiktok',
    toolLabel: 'TikTok embed code',
    targets: [
      {
        kind: 'Video',
        returns:
          'Author, date, caption, cover image, embed player and a screenshot.',
        missing: 'The video file and reliable like or comment counts.'
      },
      {
        kind: 'Profile',
        returns: 'Name and avatar.',
        missing: 'The bio and the follower count.'
      }
    ]
  },
  {
    name: 'LinkedIn',
    accent: 'blue7',
    toolHref: '/tools/linkedin-post-inspector',
    toolLabel: 'LinkedIn Post Inspector',
    targets: [
      {
        kind: 'Company page',
        returns:
          'Name, follower count, About, industry, headquarters, locations, logo and the latest updates with their text and comment count, as Markdown.',
        missing: 'The URL of each update and the older ones.'
      },
      {
        kind: 'Profile',
        returns:
          'Name, headline, location, follower count, About, experience, education, avatar and recent activity with links, as Markdown.',
        missing: 'Emails, phone numbers, connections and a screenshot.'
      },
      {
        kind: 'Post',
        returns:
          'Author, text, date, image, comment count and the first comments.',
        missing: 'The video file and the list of people who reacted.'
      },
      {
        kind: 'Job posting',
        returns:
          'Title, company, location, seniority, employment type, industry and the full description, as Markdown.',
        missing: 'The author field. People search and Sales Navigator.'
      }
    ]
  }
]

export const DELETED_POSTS = {
  title: 'A deleted post is not an error',
  paragraphs: [
    'When a post is deleted, made private or the URL is mistyped, the network serves a generic page and the request still succeeds. The response comes back with the post fields empty, or with a placeholder title such as "- YouTube" or "TikTok - Make Your Day".',
    'Before you render or store a result, check a field that every live result of that kind has. Posts and videos always have an author, so check author: a missing TikTok video can still return a date, read from its ID. Profiles and company pages have no date: a missing Instagram profile comes back from the login page, with a URL ending in /accounts/login/, and a missing LinkedIn profile comes back titled "Profile Not Found | LinkedIn" with no author. A live LinkedIn job posting has no author either, so check its title: a missing posting comes back titled just "LinkedIn".',
    'The free tools run on the same API: the [embed code tool](/tools/embed-url) for any post, the [video downloader](/tools/video-downloader) for the MP4 of an X post, the [tweet screenshot tool](/tools/tweet-screenshot) for a PNG of one, and the [sharing debugger](/tools/sharing-debugger) to preview how a link unfurls.'
  ]
}
