const { test, beforeEach, after } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const Blog = require('../models/blog')

const api = supertest(app)

const initialBlogs = [
  {
    title: 'Moi',
    author: 'Matti',
    url: 'https://example.com/1',
    likes: 5
  },
  {
    title: 'Hei',
    author: 'Maija',
    url: 'https://example.com/2',
    likes: 10
  }
]

beforeEach(async () => {
  await mongoose.connection.asPromise()

  assert.strictEqual(
    mongoose.connection.name,
    'testBloglist',
    'Wrong database for testing'
  )

  await Blog.deleteMany({})
  await Blog.insertMany(initialBlogs)
})

// 4.8
test('blogs are returned as json', async () => {
  await api
    .get('/api/blogs')
    .expect(200)
    .expect('Content-Type', /application\/json/)
})

test('all blogs are returned', async () => {
  const response = await api.get('/api/blogs')

  assert.strictEqual(
    response.body.length,
    initialBlogs.length
  )
})

// 4.9
test('blog identifier is named id', async () => {
  const response = await api.get('/api/blogs')

  response.body.forEach(blog => {
    assert.strictEqual(typeof blog.id, 'string')
    assert.strictEqual(blog._id, undefined)
  })
})

// 4.10
test('a valid blog can be added', async () => {
  const newBlog = {
    title: 'Terve',
    author: 'Pekka',
    url: 'https://example.com/3',
    likes: 15
  }

  await api
    .post('/api/blogs')
    .send(newBlog)
    .expect(201)
    .expect('Content-Type', /application\/json/)

  const blogsAtEnd = await Blog.find({})

  assert.strictEqual(
    blogsAtEnd.length,
    initialBlogs.length + 1
  )

  const addedBlog = blogsAtEnd.find(
    blog => blog.title === newBlog.title
  )

  assert.ok(addedBlog)
  assert.strictEqual(addedBlog.author, newBlog.author)
  assert.strictEqual(addedBlog.url, newBlog.url)
  assert.strictEqual(addedBlog.likes, newBlog.likes)
})

after(async () => {
  await mongoose.connection.close()
})