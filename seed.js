const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected...');

        // Check if admin exists
        let admin = await User.findOne({ email: 'admin' });
        if (admin) {
            console.log('Admin user already exists');
            process.exit();
        }

        // Create admin
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password', salt);

        admin = new User({
            email: 'admin',
            password: hashedPassword
        });

        await admin.save();
        console.log('Admin user created (email: admin, password: password)');
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedAdmin();
