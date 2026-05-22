// npm init -y
// npm install express ejs express-session bcrypt 

const express = require('express');
const path = require('path');

const session = require('express-session');

const bcrypt = require('bcrypt');

const app = express();

app.set('view engine', 'ejs');

app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

/* SESSION */

app.use(session({

    secret: 'secret-key',

    resave: false,

    saveUninitialized: false

}));

/* FAKE DATABASE */

const users = [

    {
        username: 'admin',

        password: bcrypt.hashSync('123456', 10),

        role: 'admin'
    },

    {
        username: 'user',

        password: bcrypt.hashSync('123456', 10),

        role: 'user'
    }
];

/* HOME */

app.get('/', (req, res) => {

    const categories = [

        {
            title: 'Lý luận chính trị',

            subjects: [
                'Tư tưởng Hồ Chí Minh',
                'Chủ nghĩa xã hội khoa học',
                'Triết học Mác - Lênin'
            ]
        },

        {
            title: 'Tiếng Anh',

            subjects: [
                'TOEIC',
                'IELTS',
                'Tiếng Anh 1'
            ]
        },

        {
            title: 'Cơ sở và cốt lõi ngành',

            subjects: [
                'Lập trình Web',
                'OOP',
                'Cơ sở dữ liệu'
            ]
        },

        {
            title: 'Kiến thức bổ trợ',

            subjects: [
                'UI/UX',
                'Git/Github'
            ]
        },

        {
            title: 'Module',

            subjects: [
                'AI',
                'Multimedia'
            ]
        },

        {
            title: 'Toán và Khoa học cơ bản',

            subjects: [
                'Giải tích',
                'Xác suất thống kê'
            ]
        }
    ];

    res.render('home', {

        categories,

        user: req.session.user

    });
});

/* LOGIN PAGE */

app.get('/login', (req, res) => {

    res.render('login', {

        error: null
    });
});

/* LOGIN */

app.post('/login', async (req, res) => {

    const { username, password } = req.body;

    const user = users.find(u => u.username === username);

    if (!user) {

        return res.render('login', {

            error: 'Sai username hoặc password'
        });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {

        return res.render('login', {

            error: 'Sai username hoặc password'
        });
    }

    req.session.user = {

        username: user.username,

        role: user.role
    };

    res.redirect('/');
});

/* LOGOUT */

app.get('/logout', (req, res) => {

    req.session.destroy(() => {

        res.redirect('/');
    });
});

app.listen(3000, () => {

    console.log('Server running at http://localhost:3000');
});