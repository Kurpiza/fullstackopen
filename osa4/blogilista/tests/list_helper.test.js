const { test, describe } = require('node:test')
const assert = require('node:assert')
const listHelper = require('../utils/list_helper')

const blogs = [
  {
    title: 'Moi',
    author: 'Matti',
    url: 'https://example.com/1',
    likes: 5
  },
  {
    title: 'Hei',
    author: 'Matti',
    url: 'https://example.com/2',
    likes: 3
  },
  {
    title: 'Terve',
    author: 'Maija',
    url: 'https://example.com/3',
    likes: 10
  }
]

test('dummy returns one', () => {
  assert.strictEqual(listHelper.dummy([]), 1)
})

describe('total likes', () => {
  test('empty list has zero likes', () => {
    assert.strictEqual(listHelper.totalLikes([]), 0)
  })

  test('one blog has its own likes', () => {
    assert.strictEqual(
      listHelper.totalLikes([blogs[0]]),
      5
    )
  })

  test('likes are calculated correctly', () => {
    assert.strictEqual(
      listHelper.totalLikes(blogs),
      18
    )
  })
})

describe('favorite blog', () => {
  test('empty list returns null', () => {
    assert.strictEqual(
      listHelper.favoriteBlog([]),
      null
    )
  })

  test('one blog is the favorite', () => {
    assert.deepStrictEqual(
      listHelper.favoriteBlog([blogs[0]]),
      blogs[0]
    )
  })

  test('blog with most likes is returned', () => {
    assert.deepStrictEqual(
      listHelper.favoriteBlog(blogs),
      blogs[2]
    )
  })
})

describe('most blogs', () => {
  test('empty list returns null', () => {
    assert.strictEqual(
      listHelper.mostBlogs([]),
      null
    )
  })

  test('one blog returns its author', () => {
    assert.deepStrictEqual(
      listHelper.mostBlogs([blogs[0]]),
      {
        author: 'Matti',
        blogs: 1
      }
    )
  })

  test('author with most blogs is returned', () => {
    assert.deepStrictEqual(
      listHelper.mostBlogs(blogs),
      {
        author: 'Matti',
        blogs: 2
      }
    )
  })
})

describe('most likes', () => {
  test('empty list returns null', () => {
    assert.strictEqual(
      listHelper.mostLikes([]),
      null
    )
  })

  test('one blog returns its author and likes', () => {
    assert.deepStrictEqual(
      listHelper.mostLikes([blogs[0]]),
      {
        author: 'Matti',
        likes: 5
      }
    )
  })

  test('likes are summed for each author', () => {
    assert.deepStrictEqual(
      listHelper.mostLikes(blogs.slice(0, 2)),
      {
        author: 'Matti',
        likes: 8
      }
    )
  })

  test('author with most likes is returned', () => {
    assert.deepStrictEqual(
      listHelper.mostLikes(blogs),
      {
        author: 'Maija',
        likes: 10
      }
    )
  })
})