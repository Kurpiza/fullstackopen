const dummy = (blogs) => {
  return 1
}

const totalLikes = (blogs) => {
  return blogs.reduce((sum, blog) => sum + blog.likes, 0)
}

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  return blogs.reduce((favorite, blog) =>
    blog.likes > favorite.likes ? blog : favorite
  )
}

const mostBlogs = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const counts = new Map()

  blogs.forEach(blog => {
    counts.set(
      blog.author,
      (counts.get(blog.author) || 0) + 1
    )
  })

  let result = null

  for (const [author, count] of counts) {
    if (!result || count > result.blogs) {
      result = {
        author: author,
        blogs: count
      }
    }
  }

  return result
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) {
    return null
  }

  const counts = new Map()

  blogs.forEach(blog => {
    counts.set(
      blog.author,
      (counts.get(blog.author) || 0) + blog.likes
    )
  })

  let result = null

  for (const [author, likes] of counts) {
    if (!result || likes > result.likes) {
      result = {
        author: author,
        likes: likes
      }
    }
  }

  return result
}

module.exports = {
  dummy,
  totalLikes,
  favoriteBlog,
  mostBlogs,
  mostLikes
}