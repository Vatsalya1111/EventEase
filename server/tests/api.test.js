import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { User } from '../src/models/User.js';
import { Event } from '../src/models/Event.js';
import { Registration } from '../src/models/Registration.js';
import { config } from '../src/config/env.js';
import bcrypt from 'bcryptjs';

const app = createApp();

describe('EventEase AI API Automated Test Suite', () => {
  let adminUser;
  let adminToken;
  let studentUser;
  let studentToken;
  let student2User;
  let student2Token;

  beforeEach(async () => {
    // Seed test admin
    const adminHash = await bcrypt.hash('Admin@123', 10);
    adminUser = await User.create({
      name: 'Admin Prof',
      email: 'admin@eventease.edu',
      passwordHash: adminHash,
      role: 'admin',
    });

    const adminLoginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@eventease.edu', password: 'Admin@123' });
    adminToken = adminLoginRes.body.token;

    // Seed student 1
    const studentHash = await bcrypt.hash('Student@123', 10);
    studentUser = await User.create({
      name: 'Student One',
      email: 'student1@eventease.edu',
      passwordHash: studentHash,
      role: 'student',
    });

    const studentLoginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student1@eventease.edu', password: 'Student@123' });
    studentToken = studentLoginRes.body.token;

    // Seed student 2
    student2User = await User.create({
      name: 'Student Two',
      email: 'student2@eventease.edu',
      passwordHash: studentHash,
      role: 'student',
    });

    const student2LoginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student2@eventease.edu', password: 'Student@123' });
    student2Token = student2LoginRes.body.token;
  });

  // 1. Health endpoint
  it('1. GET /api/health should return 200 with service status and database state', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toContain('EventEase AI');
    expect(res.body.database.status).toBe('connected');
  });

  // 2. User registration
  it('2. POST /api/auth/register should create a new student account with hashed password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Priya Sharma',
      email: 'priya@eventease.edu',
      password: 'SecurePassword123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe('priya@eventease.edu');
    expect(res.body.user.role).toBe('student');
    expect(res.body.token).toBeDefined();

    // Verify password is not in response and is hashed in DB
    const savedUser = await User.findOne({ email: 'priya@eventease.edu' });
    expect(savedUser.passwordHash).not.toBe('SecurePassword123');
    expect(savedUser.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  // 3. Login with valid credentials
  it('3. POST /api/auth/login should authenticate user with valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'student1@eventease.edu',
      password: 'Student@123',
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.name).toBe('Student One');
  });

  // 4. Login with invalid credentials
  it('4. POST /api/auth/login should reject invalid credentials with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'student1@eventease.edu',
      password: 'WrongPassword!',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  // 5. Protected route access rejection without token
  it('5. GET /api/auth/me should reject unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  // 6. Admin-only event creation
  it('6. POST /api/events should allow admin to create an event and forbid student', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 5);

    const eventPayload = {
      title: 'Full-Stack Web Dev Workshop',
      description: 'Hands-on training session covering React, Node.js, and MongoDB.',
      category: 'Workshop',
      eventDate: tomorrow.toISOString(),
      startTime: '10:00 AM',
      endTime: '04:00 PM',
      venue: 'Lab 201, CS Department',
      organizer: 'Coding Club',
      capacity: 50,
      status: 'published',
    };

    // Student attempt -> 403 Forbidden
    const studentRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${studentToken}`)
      .send(eventPayload);
    expect(studentRes.status).toBe(403);

    // Admin attempt -> 201 Created
    const adminRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(eventPayload);
    expect(adminRes.status).toBe(201);
    expect(adminRes.body.event.title).toBe(eventPayload.title);
  });

  // 7. Event retrieval & filtering
  it('7. GET /api/events should retrieve published events with available seat counts', async () => {
    const eventDate = new Date();
    eventDate.setDate(eventDate.getDate() + 10);

    await Event.create([
      {
        title: 'Robotics Workshop',
        description: 'Building autonomous line-follower robots from scratch.',
        category: 'Workshop',
        eventDate,
        startTime: '09:00 AM',
        endTime: '01:00 PM',
        venue: 'Robotics Lab',
        organizer: 'Robotics Society',
        capacity: 30,
        status: 'published',
        createdBy: adminUser._id,
      },
      {
        title: 'Cultural Fest Rehearsal',
        description: 'Internal rehearsal session for college cultural festival.',
        category: 'Cultural',
        eventDate,
        startTime: '05:00 PM',
        endTime: '08:00 PM',
        venue: 'Auditorium',
        organizer: 'Dance Club',
        capacity: 40,
        status: 'draft',
        createdBy: adminUser._id,
      },
    ]);

    const res = await request(app).get('/api/events?category=Workshop');
    expect(res.status).toBe(200);
    expect(res.body.events.length).toBe(1);
    expect(res.body.events[0].title).toBe('Robotics Workshop');
    expect(res.body.events[0].availableSeats).toBe(30);
    expect(res.body.events[0].registeredCount).toBe(0);
  });

  // 8. Event editing and status update
  it('8. PUT & PATCH /api/events/:id should allow admin to edit event and update status', async () => {
    const event = await Event.create({
      title: 'Original Title',
      description: 'Original event description with more than 10 characters.',
      category: 'Technical',
      eventDate: new Date(Date.now() + 86400000),
      startTime: '10:00 AM',
      endTime: '01:00 PM',
      venue: 'Seminar Hall',
      organizer: 'CS Dept',
      capacity: 50,
      status: 'draft',
      createdBy: adminUser._id,
    });

    // Update details
    const updateRes = await request(app)
      .put(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Updated Event Title',
        description: 'Updated event description with more than 10 characters.',
        category: 'Technical',
        eventDate: new Date(Date.now() + 86400000).toISOString(),
        startTime: '11:00 AM',
        endTime: '02:00 PM',
        venue: 'Grand Auditorium',
        organizer: 'CS Dept',
        capacity: 60,
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.event.title).toBe('Updated Event Title');

    // Update status
    const statusRes = await request(app)
      .patch(`/api/events/${event._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'published' });

    expect(statusRes.status).toBe(200);
    expect(statusRes.body.event.status).toBe('published');
  });

  // 9. Duplicate registration prevention
  it('9. POST /api/events/:id/register should prevent duplicate active registrations', async () => {
    const event = await Event.create({
      title: 'AI Summit',
      description: 'Keynotes on deep learning, transformer models, and AI safety.',
      category: 'Seminar',
      eventDate: new Date(Date.now() + 86400000 * 2),
      startTime: '10:00 AM',
      endTime: '04:00 PM',
      venue: 'Main Hall',
      organizer: 'Tech Forum',
      capacity: 20,
      status: 'published',
      createdBy: adminUser._id,
    });

    // First registration -> 201 Created
    const firstRes = await request(app)
      .post(`/api/events/${event._id}/register`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(firstRes.status).toBe(201);
    expect(firstRes.body.success).toBe(true);

    // Second registration attempt -> 409 Conflict
    const secondRes = await request(app)
      .post(`/api/events/${event._id}/register`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(secondRes.status).toBe(409);
    expect(secondRes.body.message).toContain('already registered');
  });

  // 10. Registration capacity enforcement
  it('10. POST /api/events/:id/register should enforce maximum registration capacity', async () => {
    const limitedEvent = await Event.create({
      title: 'Limited Seats Masterclass',
      description: 'Exclusive hands-on masterclass limited strictly to 1 participant.',
      category: 'Workshop',
      eventDate: new Date(Date.now() + 86400000 * 3),
      startTime: '02:00 PM',
      endTime: '05:00 PM',
      venue: 'VIP Room',
      organizer: 'Guest Speaker',
      capacity: 1, // Only 1 seat!
      status: 'published',
      createdBy: adminUser._id,
    });

    // Student 1 registers -> succeeds
    const reg1 = await request(app)
      .post(`/api/events/${limitedEvent._id}/register`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(reg1.status).toBe(201);

    // Student 2 tries to register -> fails with 400 (capacity full)
    const reg2 = await request(app)
      .post(`/api/events/${limitedEvent._id}/register`)
      .set('Authorization', `Bearer ${student2Token}`);
    expect(reg2.status).toBe(400);
    expect(reg2.body.message).toContain('maximum capacity');
  });

  // 11. Cancellation behavior
  it('11. DELETE /api/registrations/:id should cancel student registration', async () => {
    const event = await Event.create({
      title: 'Music Gala',
      description: 'Annual college evening orchestra performance and gala.',
      category: 'Cultural',
      eventDate: new Date(Date.now() + 86400000 * 4),
      startTime: '06:00 PM',
      endTime: '09:00 PM',
      venue: 'Amphitheater',
      organizer: 'Music Society',
      capacity: 100,
      status: 'published',
      createdBy: adminUser._id,
    });

    const reg = await Registration.create({
      student: studentUser._id,
      event: event._id,
      status: 'registered',
    });

    const cancelRes = await request(app)
      .delete(`/api/registrations/${reg._id}`)
      .set('Authorization', `Bearer ${studentToken}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.success).toBe(true);

    const updatedReg = await Registration.findById(reg._id);
    expect(updatedReg.status).toBe('cancelled');
  });

  // 12. Unauthorized registration access
  it('12. DELETE /api/registrations/:id should prevent a student from cancelling another student registration', async () => {
    const event = await Event.create({
      title: 'Sports Meet',
      description: 'Annual inter-department track and field sports competition.',
      category: 'Sports',
      eventDate: new Date(Date.now() + 86400000 * 4),
      startTime: '08:00 AM',
      endTime: '02:00 PM',
      venue: 'Track Field',
      organizer: 'Sports Committee',
      capacity: 50,
      status: 'published',
      createdBy: adminUser._id,
    });

    // Registration belongs to Student 1
    const reg = await Registration.create({
      student: studentUser._id,
      event: event._id,
      status: 'registered',
    });

    // Student 2 attempts to cancel Student 1's registration
    const unauthorizedRes = await request(app)
      .delete(`/api/registrations/${reg._id}`)
      .set('Authorization', `Bearer ${student2Token}`);

    expect(unauthorizedRes.status).toBe(403);
    expect(unauthorizedRes.body.message).toContain('Unauthorized');
  });

  // 13. Analytics responses
  it('13. GET /api/admin/analytics/overview should return calculated platform statistics', async () => {
    const res = await request(app)
      .get('/api/admin/analytics/overview')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.totalEvents).toBeDefined();
    expect(res.body.data.activeRegistrations).toBeDefined();
    expect(res.body.data.totalStudents).toBe(2);
  });

  // 14. AI missing-key behavior
  it('14. POST /api/ai/generate-description should return helpful error if API key is unconfigured', async () => {
    const originalKey = config.GEMINI_API_KEY;
    config.GEMINI_API_KEY = '';

    try {
      // When GEMINI_API_KEY is not set or empty, service returns 503 with configuration message
      const res = await request(app)
        .post('/api/ai/generate-description')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'Hackathon 2026',
          category: 'Hackathon',
        });

      expect([502, 503]).toContain(res.status);
      expect(res.body.message).toMatch(/Gemini API key|configured/i);
    } finally {
      config.GEMINI_API_KEY = originalKey;
    }
  });

  // 15. Validation and error responses
  it('15. POST /api/auth/register with invalid data should return 400 with validation errors', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: '',
      email: 'not-an-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
    expect(res.body.errors.length).toBeGreaterThanOrEqual(1);
  });
});
