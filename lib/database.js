const fs = require('fs/promises');
const path = require('path');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { randomUUID } = require('crypto');

const uploadsDir = path.join(__dirname, '..', 'uploads');

const filePaths = {
    database: 'MongoDB',
    users: 'MongoDB users collection',
    categories: 'MongoDB categories collection',
    documents: 'MongoDB documents collection',
    comments: 'MongoDB comments collection',
    contacts: 'MongoDB contacts collection',
    site: 'MongoDB site collection'
};

const categorySeeds = [
    {
        id: 'ly-luan-chinh-tri',
        title: 'Lý luận chính trị',
        subjects: ['Tư tưởng Hồ Chí Minh', 'Chủ nghĩa xã hội khoa học', 'Triết học Mác - Lênin']
    },
    {
        id: 'tieng-anh',
        title: 'Tiếng Anh',
        subjects: ['TOEIC', 'IELTS', 'Tiếng Anh 1']
    },
    {
        id: 'co-so-nganh',
        title: 'Cơ sở và cốt lõi ngành',
        subjects: ['Lập trình Web', 'OOP', 'Cơ sở dữ liệu']
    },
    {
        id: 'kien-thuc-bo-tro',
        title: 'Kiến thức bổ trợ',
        subjects: ['UI/UX', 'Git/GitHub']
    },
    {
        id: 'module',
        title: 'Module',
        subjects: ['AI', 'Multimedia']
    },
    {
        id: 'toan-khoa-hoc',
        title: 'Toán và Khoa học cơ bản',
        subjects: ['Giải tích', 'Xác suất thống kê']
    }
];

const defaultSiteData = {
    id: 'default',
    stats: {
        totalViews: 0
    },
    homeContent: {
        heroTitle: 'Website chia sẻ tài liệu cho sinh viên',
        heroText: 'Quản lý tài khoản, phân loại tài liệu theo danh mục, xem nội dung tóm tắt và tải lên các tệp học tập PDF, DOCX, PPTX hoặc link Google Drive.',
        aboutTitle: 'Giới thiệu về website',
        aboutText: 'Đây là không gian chia sẻ tài liệu học tập cho sinh viên với mục tiêu giúp việc tìm kiếm, lưu trữ và đóng góp tài liệu trở nên thuận tiện hơn.',
        contactTitle: 'Thông tin liên hệ',
        contactText: 'Nếu bạn cần hỗ trợ hoặc muốn đóng góp thêm nội dung cho kho tài liệu, hãy để lại thông tin bên cạnh để nhóm quản trị phản hồi.',
        contactEmail: 'docs-share@gmail.com',
        contactPhone: '0123 456 789',
        contactAddress: 'Số 1 Đại Cồ Việt, phường Bạch Mai, Hà Nội'
    },
    adPopup: {
        enabled: true,
        title: 'Ưu đãi tài liệu premium',
        message: 'Nhận ngay bộ mẫu slide và đề cương ôn tập mới nhất dành cho sinh viên ngành CNTT.',
        buttonText: 'Xem ngay',
        buttonLink: '/documents'
    }
};

const baseSchemaOptions = {
    id: false,
    versionKey: false,
    toJSON: {
        virtuals: true,
        transform(document, returnedObject) {
            delete returnedObject._id;
            return returnedObject;
        }
    }
};

const userSchema = new mongoose.Schema({
    id: { type: String, default: randomUUID, unique: true, index: true },
    fullName: { type: String, required: true },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    username: { type: String, required: true, unique: true, index: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'user'], default: 'user' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
}, baseSchemaOptions);

const categorySchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    subjects: { type: [String], default: [] }
}, baseSchemaOptions);

const documentSchema = new mongoose.Schema({
    id: { type: String, default: randomUUID, unique: true, index: true },
    title: { type: String, required: true },
    subject: { type: String, required: true },
    categoryId: { type: String, required: true },
    categoryName: { type: String, required: true },
    description: { type: String, required: true },
    content: { type: String, required: true },
    sourceType: { type: String, enum: ['file', 'google-drive'], default: 'file' },
    driveLink: { type: String, default: '' },
    originalFileName: { type: String, default: '' },
    storedFileName: { type: String, default: '' },
    mimeType: { type: String, default: '' },
    fileSize: { type: Number, default: 0 },
    uploader: { type: String, required: true },
    uploaderId: { type: String, default: '' },
    viewCount: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
}, baseSchemaOptions);

const commentSchema = new mongoose.Schema({
    id: { type: String, default: randomUUID, unique: true, index: true },
    documentId: { type: String, required: true, index: true },
    documentTitle: { type: String, required: true },
    userId: { type: String, default: '' },
    name: { type: String, required: true },
    email: { type: String, required: true },
    content: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    createdAt: { type: Date, default: Date.now }
}, baseSchemaOptions);

const contactSchema = new mongoose.Schema({
    id: { type: String, default: randomUUID, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    message: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
}, baseSchemaOptions);

const siteSchema = new mongoose.Schema({
    id: { type: String, default: 'default', unique: true, index: true },
    stats: {
        totalViews: { type: Number, default: 0 }
    },
    homeContent: {
        heroTitle: String,
        heroText: String,
        aboutTitle: String,
        aboutText: String,
        contactTitle: String,
        contactText: String,
        contactEmail: String,
        contactPhone: String,
        contactAddress: String
    },
    adPopup: {
        enabled: Boolean,
        title: String,
        message: String,
        buttonText: String,
        buttonLink: String
    }
}, baseSchemaOptions);

const User = mongoose.models.User || mongoose.model('User', userSchema);
const Category = mongoose.models.Category || mongoose.model('Category', categorySchema);
const Document = mongoose.models.Document || mongoose.model('Document', documentSchema);
const Comment = mongoose.models.Comment || mongoose.model('Comment', commentSchema);
const Contact = mongoose.models.Contact || mongoose.model('Contact', contactSchema);
const Site = mongoose.models.Site || mongoose.model('Site', siteSchema);

async function ensureDirectory(directoryPath) {
    await fs.mkdir(directoryPath, { recursive: true });
}

function plain(document) {
    return document ? document.toJSON() : null;
}

function byNewest(left, right) {
    return new Date(right.createdAt) - new Date(left.createdAt);
}

async function seedUsers() {
    if (await User.exists({})) {
        return;
    }

    const adminPassword = await bcrypt.hash('123456', 10);
    const userPassword = await bcrypt.hash('123456', 10);

    await User.create([
        {
            fullName: 'Quản trị viên',
            email: 'admin@example.com',
            username: 'admin',
            password: adminPassword,
            role: 'admin'
        },
        {
            fullName: 'Người dùng mẫu',
            email: 'user@example.com',
            username: 'user',
            password: userPassword,
            role: 'user'
        }
    ]);
}

async function seedCategories() {
    if (await Category.exists({})) {
        return;
    }

    await Category.create(categorySeeds);
}

async function seedDocuments() {
    if (await Document.exists({})) {
        return;
    }

    const categories = await getCategories();

    await Document.create([
        {
            title: 'Tổng hợp đề cương Lập trình Web',
            subject: 'Lập trình Web',
            categoryId: 'co-so-nganh',
            categoryName: categories.find((item) => item.id === 'co-so-nganh').title,
            description: 'Bộ đề cương ngắn gọn cho phần HTML, CSS, JavaScript và Express.',
            content: 'Tài liệu tóm tắt kiến thức nền tảng để ôn thi cuối kỳ môn Lập trình Web.',
            originalFileName: 'de-cuong-lap-trinh-web.pdf',
            mimeType: 'application/pdf',
            uploader: 'admin'
        },
        {
            title: 'Slide nhập môn UI/UX',
            subject: 'UI/UX',
            categoryId: 'kien-thuc-bo-tro',
            categoryName: categories.find((item) => item.id === 'kien-thuc-bo-tro').title,
            description: 'Slide giới thiệu hành trình thiết kế trải nghiệm người dùng.',
            content: 'Gồm các khái niệm wireframe, prototype, heuristic và kiểm thử khả dụng.',
            originalFileName: 'slide-ui-ux.pptx',
            mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            uploader: 'admin'
        }
    ]);
}

async function seedSite() {
    const siteData = await Site.findOne({ id: 'default' });

    if (!siteData) {
        await Site.create(defaultSiteData);
        return;
    }

    await Site.updateOne({ id: 'default' }, {
        $set: {
            stats: {
                ...defaultSiteData.stats,
                ...(siteData.stats ? siteData.stats.toJSON() : {})
            },
            homeContent: {
                ...defaultSiteData.homeContent,
                ...(siteData.homeContent ? siteData.homeContent.toJSON() : {})
            },
            adPopup: {
                ...defaultSiteData.adPopup,
                ...(siteData.adPopup ? siteData.adPopup.toJSON() : {})
            }
        }
    });
}

async function ensureSeedData() {
    await ensureDirectory(uploadsDir);
    await seedUsers();
    await seedCategories();
    await seedDocuments();
    await seedSite();
}

async function getUsers() {
    return (await User.find({}).sort({ createdAt: -1 })).map(plain);
}

async function getUserById(id) {
    return plain(await User.findOne({ id }));
}

async function getCategories() {
    return (await Category.find({}).sort({ title: 1 })).map(plain);
}

async function getDocuments() {
    return (await Document.find({}).sort({ createdAt: -1 })).map(plain);
}

async function getDocumentById(id) {
    return plain(await Document.findOne({ id }));
}

async function createUser(user) {
    return plain(await User.create(user));
}

async function updateUser(id, payload) {
    const nextPayload = {
        fullName: payload.fullName,
        email: payload.email,
        phone: payload.phone,
        username: payload.username,
        role: payload.role,
        updatedAt: new Date()
    };

    return plain(await User.findOneAndUpdate({ id }, nextPayload, { returnDocument: 'after' }));
}

async function deleteUser(id) {
    const deleted = await User.findOneAndDelete({ id });
    return Boolean(deleted);
}

async function createDocument(document) {
    if (document.sourceType === 'file') {
        const filePath = path.join(uploadsDir, document.storedFileName);
        await fs.writeFile(filePath, document.fileBuffer);
    }

    return plain(await Document.create({
        title: document.title,
        subject: document.subject,
        categoryId: document.categoryId,
        categoryName: document.categoryName,
        description: document.description,
        content: document.content,
        sourceType: document.sourceType,
        driveLink: document.driveLink,
        originalFileName: document.originalFileName,
        storedFileName: document.storedFileName,
        mimeType: document.mimeType,
        fileSize: document.fileSize,
        uploader: document.uploader,
        uploaderId: document.uploaderId
    }));
}

async function updateDocument(id, payload) {
    const categories = await getCategories();
    const document = await getDocumentById(id);

    if (!document) {
        return null;
    }

    const nextCategory = categories.find((item) => item.id === payload.categoryId) || null;

    return plain(await Document.findOneAndUpdate({ id }, {
        title: payload.title,
        subject: payload.subject,
        description: payload.description,
        content: payload.content,
        categoryId: payload.categoryId,
        categoryName: nextCategory ? nextCategory.title : document.categoryName,
        driveLink: payload.driveLink || document.driveLink || '',
        updatedAt: new Date()
    }, { returnDocument: 'after' }));
}

async function incrementDocumentView(id) {
    return plain(await Document.findOneAndUpdate({ id }, {
        $inc: { viewCount: 1 }
    }, { returnDocument: 'after' }));
}

async function deleteDocument(id) {
    const document = await Document.findOneAndDelete({ id });

    if (!document) {
        return false;
    }

    if (document.storedFileName) {
        const targetPath = path.join(uploadsDir, document.storedFileName);

        try {
            await fs.unlink(targetPath);
        } catch (error) {
            if (error.code !== 'ENOENT') {
                throw error;
            }
        }
    }

    await Comment.deleteMany({ documentId: id });
    return true;
}

async function getComments() {
    return (await Comment.find({}).sort({ createdAt: -1 })).map(plain);
}

async function getCommentsByDocumentId(documentId) {
    return (await Comment.find({ documentId }).sort({ createdAt: -1 })).map(plain);
}

async function createComment(comment) {
    return plain(await Comment.create(comment));
}

async function deleteComment(id) {
    const deleted = await Comment.findOneAndDelete({ id });
    return Boolean(deleted);
}

async function getContacts() {
    return (await Contact.find({}).sort({ createdAt: -1 })).map(plain);
}

async function createContact(contact) {
    return plain(await Contact.create(contact));
}

async function deleteContact(id) {
    const deleted = await Contact.findOneAndDelete({ id });
    return Boolean(deleted);
}

async function getSiteData() {
    const siteData = plain(await Site.findOne({ id: 'default' }));
    return {
        ...defaultSiteData,
        ...(siteData || {}),
        stats: {
            ...defaultSiteData.stats,
            ...((siteData && siteData.stats) || {})
        },
        homeContent: {
            ...defaultSiteData.homeContent,
            ...((siteData && siteData.homeContent) || {})
        },
        adPopup: {
            ...defaultSiteData.adPopup,
            ...((siteData && siteData.adPopup) || {})
        }
    };
}

async function updateSiteData(payload) {
    const current = await getSiteData();
    const nextSiteData = {
        ...current,
        ...payload,
        id: 'default',
        homeContent: {
            ...current.homeContent,
            ...(payload.homeContent || {})
        },
        adPopup: {
            ...current.adPopup,
            ...(payload.adPopup || {})
        },
        stats: {
            ...current.stats,
            ...(payload.stats || {})
        }
    };

    await Site.updateOne({ id: 'default' }, { $set: nextSiteData }, { upsert: true });
    return nextSiteData;
}

async function incrementSiteViews() {
    const siteData = await Site.findOneAndUpdate({ id: 'default' }, {
        $inc: { 'stats.totalViews': 1 }
    }, { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true });

    return siteData.stats.totalViews;
}

module.exports = {
    ensureSeedData,
    filePaths,
    getCategories,
    getComments,
    getCommentsByDocumentId,
    getContacts,
    getDocumentById,
    getDocuments,
    getSiteData,
    getUserById,
    getUsers,
    createComment,
    createContact,
    createDocument,
    createUser,
    deleteComment,
    deleteContact,
    deleteDocument,
    deleteUser,
    incrementDocumentView,
    incrementSiteViews,
    updateDocument,
    updateSiteData,
    updateUser
};
