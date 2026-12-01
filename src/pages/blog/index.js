import { layout, theme } from 'theme'
import Meta from 'components/elements/Meta/Meta'
import Heading from 'components/elements/Heading'
import Flex from 'components/elements/Flex'
import Layout from 'components/patterns/Layout'
import Caption from 'components/patterns/Caption/Caption'
import { useBlogIndex } from 'components/hook/use-blog-index'
import React from 'react'
import { BlogPostList } from 'components/pages/blog/blog-posts'

export const Head = () => (
  <Meta description='Read how Microlink runs headless Chrome, detects antibot systems and speeds up screenshots, plus news about API features and products.' />
)

const PageBlog = () => {
  const posts = useBlogIndex()

  return (
    <Layout footer={{ style: { background: 'transparent' } }}>
      <Flex
        css={theme({
          flexDirection: 'column',
          alignItems: 'center'
        })}
      >
        <Heading css={{ maxWidth: layout.large }}>Blog</Heading>

        <Caption
          forwardedAs='h2'
          css={theme({
            pt: [3, null, 4],
            px: 4,
            maxWidth: layout.small
          })}
        >
          Engineering details through Microlink.
        </Caption>

        <Flex
          css={theme({
            pt: [3, null, 4],
            px: [2, null, 4],
            width: '100%',
            maxWidth: layout.normal,
            flexDirection: 'column'
          })}
        >
          {posts.map((post, index) => (
            <BlogPostList
              key={post.title}
              {...post}
              isLastPost={index === posts.length - 1}
            />
          ))}
        </Flex>
      </Flex>
    </Layout>
  )
}

export default PageBlog
