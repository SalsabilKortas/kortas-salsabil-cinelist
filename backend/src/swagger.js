import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'CineList API',
      version: '1.0.0',
      description: 'API REST pour suivre des films et séries et publier des avis.',
    },
    servers: [{ url: 'http://localhost:3000' }],
    components: {
      schemas: {
        Media: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            title: { type: 'string', example: 'Inception' },
            type: { type: 'string', enum: ['movie', 'series'], example: 'movie' },
            genre: { type: 'string', nullable: true, example: 'Sci-Fi' },
            year: { type: 'integer', nullable: true, example: 2010 },
            synopsis: { type: 'string', nullable: true },
            status: { type: 'string', enum: ['to_watch', 'watching', 'watched'], example: 'watched' },
          },
        },
        MediaInput: {
          type: 'object',
          required: ['title', 'type'],
          properties: {
            title: { type: 'string', example: 'Inception' },
            type: { type: 'string', enum: ['movie', 'series'] },
            genre: { type: 'string', example: 'Sci-Fi' },
            year: { type: 'integer', example: 2010 },
            synopsis: { type: 'string' },
            status: { type: 'string', enum: ['to_watch', 'watching', 'watched'] },
          },
        },
        Review: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            mediaId: { type: 'integer', example: 1 },
            author: { type: 'string', example: 'Salsabil' },
            rating: { type: 'integer', minimum: 1, maximum: 10, example: 9 },
            comment: { type: 'string', nullable: true, example: 'Great movie' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        ReviewInput: {
          type: 'object',
          required: ['mediaId', 'author', 'rating'],
          properties: {
            mediaId: { type: 'integer', example: 1 },
            author: { type: 'string', example: 'Salsabil' },
            rating: { type: 'integer', minimum: 1, maximum: 10, example: 9 },
            comment: { type: 'string', example: 'Great movie' },
          },
        },
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string' },
            errors: { type: 'array', items: { type: 'string' } },
          },
        },
      },
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

export default swaggerJsdoc(options);