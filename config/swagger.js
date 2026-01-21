const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Multi-Tenant Socket Server API',
            version: '1.0.0',
            description: 'API documentation for the Multi-Tenant Socket Application',
        },
        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Local server',
            },
        ],
    },
    apis: ['./swagger/docs/**/*.js'], // Files containing Swagger annotations
};

module.exports = swaggerOptions;
