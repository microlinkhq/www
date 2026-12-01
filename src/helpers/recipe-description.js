const MIN_LENGTH = 70
const MAX_LENGTH = 160

const CODE_DETAILS =
  'JavaScript code for the Microlink SDK, with an example request.'

export const RECIPE_DESCRIPTIONS = {
  amazon:
    'Code to extract the price and currency symbol from an Amazon product page.',
  assc: 'Code to extract the price from an Antisocial Social Club (ASSC) product page, using the .money selector.',
  balenciaga:
    'Code to render a Balenciaga product page and extract its price and currency from itemprop attributes.',
  betalist:
    'Code to render a BetaList market page and extract the name, link, pitch and image of each startup.',
  canopy:
    'Code to extract the products on a Canopy shop page, with the title, brand, image, product link and Amazon link of each one.',
  codepen:
    'Code to take a screenshot of a CodePen pen with the page header hidden, and return the image URL.',
  debugCss:
    'Take a screenshot with a randomly colored outline around every element, to help you debug the CSS layout of a page.',
  emails:
    'Find the email addresses in the body of a web page, using a Microlink data rule with the email type.',
  embed:
    'Request the embed HTML and scripts for a YouTube, SoundCloud, Twitter or other oEmbed link, with a maximum width of 350 pixels.',
  excerpt:
    'Get a short excerpt of an article from its HTML, using Mozilla Readability in a Microlink function.',
  favicon:
    'Find a favicon in the link tags of a page, by favicon.ico URL or image/x-icon type, and get its URL, file type, size and dimensions.',
  fca: 'Code to extract the name, address, contact details, reference number and company number of a firm from the FCA register.',
  fullScreenshot:
    'Request a screenshot of a full web page with the fullPage option, and get the image URL, file type, size and dimensions.',
  github:
    'Code to extract the number of followers, accounts followed and starred repositories from a GitHub profile.',
  google:
    'Code to extract the title, description, link and breadcrumb of each result on a Google Search page.',
  hackerNews:
    'Code to extract the title and link of each post on the Hacker News home page.',
  headings:
    'Extract the text of every h1, h2, h3, h4, h5 and h6 heading on a web page, grouped by heading level.',
  healthcheck:
    'Check if a URL is reachable, and get the response URL, HTTP status code, headers and page HTML.',
  html: 'Get the HTML markup of a web page, including its head and body, with a data rule that selects the html element.',
  images:
    'List the images in the img tags of a web page, and get the URL, file type, size and dimensions of each one.',
  imdb: 'Code to extract the director, writer, duration, year, rating and number of ratings from an IMDb title page.',
  instagram:
    'Code to extract the avatar and stats of an Instagram profile from its Open Graph tags.',
  jsonLd:
    'Extract the structured data of a web page from the contents of each application/ld+json script tag.',
  lighthouse:
    'Run a Lighthouse audit on a web page with the lr-mobile preset, and get the report in your JavaScript code.',
  meetup:
    'Code to extract the member count of a Meetup group and its past events, with the title, link and attendee count of each event.',
  parcel:
    'Code to take a screenshot of the raw version of a Parcel page, using the iPhone X device setting, and return the image URL.',
  pdf: 'Generate a PDF of a web page with JavaScript, and get the URL, type and size of the file.',
  producthunt:
    'Code to extract the contents of the reviews link from a Product Hunt product page.',
  reddit:
    'Code to extract the karma, cake day and avatar of a Reddit user from their profile page.',
  ripndip:
    'Code to extract the price from a RIPNDIP clothing product page, using the #ProductPrice selector.',
  screenshot:
    'Take a screenshot of a web page with the default settings, and get the image URL, file type, size and dimensions.',
  soundcloud:
    'Code to detect the audio source of a SoundCloud track and extract its number of plays.',
  spotify:
    'Code to detect the audio source of a Spotify track, along with page metadata such as its title and image.',
  technologyStack:
    'Identify the technologies behind a website with Wappalyzer, in a request that skips the Lighthouse report.',
  telegram:
    'Code to extract the number of subscribers, photos and links from the web page of a Telegram channel.',
  text: 'Extract the main text of an article with Mozilla Readability in a Microlink function, and remove extra whitespace.',
  tiktok:
    'Code to extract the song name and the number of likes, comments and shares from a TikTok video page.',
  twitter:
    'Code to extract the banner, stats and latest tweets of a Twitter profile, or the date, likes and retweets of a single tweet.',
  uris: 'List the URLs found in the HTML of a web page, using the html-urls package in a Microlink function.',
  wipoid:
    'Code to extract the price from a Wipoid product page as a number, using the #our_price_display selector.',
  youtube:
    'Code to detect the video and audio sources of a YouTube video and extract its number of views.',
  zalando:
    'Code to extract the price and color of a Zalando product from its Twitter card tags.'
}

const fitsSearchResult = text =>
  text?.length >= MIN_LENGTH && text.length <= MAX_LENGTH

const withCodeDetails = text =>
  `${text}${/[.!?…]$/.test(text) ? '' : '.'} ${CODE_DETAILS}`

export const recipeMetaDescription = ({
  key,
  name,
  description,
  domain,
  isProvider
}) =>
  RECIPE_DESCRIPTIONS[key] ||
  [
    description,
    description && withCodeDetails(description),
    withCodeDetails(`${name} recipe${isProvider ? ` for ${domain}` : ''}`)
  ].find(fitsSearchResult)
