import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Event from './models/Event.js';
import Registration from './models/Registration.js';
import connectDB from './config/db.js';

dotenv.config();

// Remove top-level connectDB call. We will connect inside the seedData async function

const seedData = async () => {
  try {
    // Connect to database and wait for it
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/college_events');
    console.log('Database connected.');

    // Drop database to remove any conflicting legacy collections and indexes
    await mongoose.connection.db.dropDatabase();
    console.log('Database dropped clean.');



    // Seed default credentials
    const adminUser = await User.create({
      name: 'Admin Administrator',
      email: 'admin@college.com',
      password: 'adminpassword',
      role: 'admin',
      profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&q=80',
    });

    const studentUser = await User.create({
      name: 'Sarah Connor',
      email: 'student@college.com',
      password: 'studentpassword',
      role: 'student',
      profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&q=80',
    });

    console.log('Default credentials created:');
    console.log('- Admin: admin@college.com / adminpassword');
    console.log('- Student: student@college.com / studentpassword');

    // Dates relative to current date
    const today = new Date();
    
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const nextMonth = new Date(today);
    nextMonth.setDate(today.getDate() + 30);

    const lastWeek = new Date(today);
    lastWeek.setDate(today.getDate() - 7);

    const defaultEvents = [
      {
        title: 'Hackathon 2026: Code the Future',
        description: 'A 24-hour campus-wide hackathon focusing on creating open-source solutions for smart cities, healthcare, and educational accessibility. Build a prototype, pitch to venture capitalists, and win amazing tech packages and cash awards.',
        date: nextWeek,
        time: '09:00 AM',
        venue: 'Main Campus Seminar Hall & IT Lab C',
        category: 'Technical',
        image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=60',
        status: 'Upcoming',
      },
      {
        title: 'Zenith: Annual Cultural Carnival',
        description: 'Celebrate art, music, dance, and drama at our annual college festival Zenith! Featuring rock concerts, classical choreography performance competitions, street food stalls, graphic art galleries, and short film screenings.',
        date: nextMonth,
        time: '05:30 PM',
        venue: 'Main Auditorium Complex',
        category: 'Cultural',
        image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=60',
        status: 'Upcoming',
      },
      {
        title: 'Inter-College Basketball Championship',
        description: 'The final championship tournament hosting 16 regional colleges. Come support our college team in their final march to the trophy! Entry is free for all university students, snacks and merchandise available.',
        date: lastWeek,
        time: '02:00 PM',
        venue: 'Indoor Sports Arena - Court A',
        category: 'Sports',
        image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&auto=format&fit=crop&q=60',
        status: 'Completed',
      },
      {
        title: 'Figma UI/UX Design Workshop',
        description: 'A hands-on, intensive workshop to master Figma, advanced design systems, component auto-layout, prototyping, and modern dark-mode visual trends inspired by Vercel and Linear. Led by industry-leading product designers.',
        date: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        time: '10:00 AM',
        venue: 'Design Studio Lab, Engineering Block Room 402',
        category: 'Workshop',
        image: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?w=800&auto=format&fit=crop&q=60',
        status: 'Upcoming',
      },
      {
        title: 'GenAI & Large Language Models Seminar',
        description: 'An introductory seminar on the latest trends in Generative AI, Large Language Models, and deep learning neural networks. Learn about Prompt Engineering, fine-tuning techniques, and future employment directions.',
        date: lastWeek,
        time: '11:00 AM',
        venue: 'E-Learning Center Hall B',
        category: 'Technical',
        image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=60',
        status: 'Completed',
      }
    ];

    const seededEvents = await Event.insertMany(defaultEvents);
    console.log('Default events inserted.');

    // Seed standard registrations for Sarah Connor (the student)
    await Registration.create({
      userId: studentUser._id,
      eventId: seededEvents[0]._id, // Sarah registers for Hackathon
    });

    await Registration.create({
      userId: studentUser._id,
      eventId: seededEvents[3]._id, // Sarah registers for Figma Workshop
    });

    console.log('Mock registrations seeded.');
    console.log('Seeding Database Successful!');
    process.exit();
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
