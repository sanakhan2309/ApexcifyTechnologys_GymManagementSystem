# Gym Management System

A full-stack gym management system built with React, Node.js, MongoDB, and Tailwind CSS.

## Features

- **Authentication & Roles**: JWT-based auth with Admin, Trainer, and Member roles.
- **Class Scheduling**: Admins can create sessions, and Members can book them.
- **Trainer Management**: List of trainers and their specialties.
- **Workout & Diet Plans**: Trainers can assign text-based plans to specific members.
- **Attendance Tracking**: Manual attendance toggle for Admins and Trainers.
- **Payments**: Stripe integration for monthly memberships.
- **Notifications**: Automated email notifications via Nodemailer for bookings and payments.
- **Responsive Dashboard**: Modern UI built with Tailwind CSS.

## Setup

### Backend
1. Go to `backend/`
2. Run `npm install`
3. Create a `.env` file with:
   - `PORT=5000`
   - `MONGO_URI`
   - `JWT_SECRET`
   - `STRIPE_SECRET_KEY`
   - `EMAIL_USER`
   - `EMAIL_PASS`
4. Run `npm run dev`

### Frontend
1. Go to `frontend/`
2. Run `npm install`
3. Run `npm run dev`

## Roles
- **Admin**: Full access to users, sessions, and attendance.
- **Trainer**: Can create workout/diet plans and mark attendance.
- **Member**: Can view profile, book sessions, view plans, and pay for membership.
