import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('CommunitiesController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('should create, list, search, fetch by id, and return 404 for missing id', async () => {
    // 1. POST /api/communities -> 201 Created
    const createRes = await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Nairobi Tech Builders',
        description: 'Developers in Ruiru and Nairobi',
        type: 'interest',
      })
      .expect(201);

    const createdId = createRes.body.id;
    expect(createdId).toBeDefined();
    expect(createRes.body.name).toBe('Nairobi Tech Builders');

    // Create a second community to verify search filtering
    await request(app.getHttpServer())
      .post('/api/communities')
      .send({
        name: 'Umoja Book Club',
        description: 'Weekly reading meetups',
        type: 'local',
      })
      .expect(201);

    // 2. GET /api/communities -> 200 OK (all communities)
    const listRes = await request(app.getHttpServer())
      .get('/api/communities')
      .expect(200);
    expect(listRes.body).toHaveLength(2);

    // 3. GET /api/communities?search=nairobi -> 200 OK (filtered)
    const searchRes = await request(app.getHttpServer())
      .get('/api/communities?search=nairobi')
      .expect(200);
    expect(searchRes.body).toHaveLength(1);
    expect(searchRes.body[0].name).toBe('Nairobi Tech Builders');

    // 4. GET /api/communities/:id -> 200 OK (valid ID)
    const singleRes = await request(app.getHttpServer())
      .get(`/api/communities/${createdId}`)
      .expect(200);
    expect(singleRes.body.id).toBe(createdId);

    // 5. GET /api/communities/:id -> 404 Not Found (missing ID)
    await request(app.getHttpServer())
      .get('/api/communities/does-not-exist')
      .expect(404);
  });
});
