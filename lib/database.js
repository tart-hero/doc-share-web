const fs = require('fs/promises');
const path = require('path');
const bcrypt = require('bcrypt');
const { randomUUID } = require('crypto');

const dataDir = path.join(__dirname, '..', 'data');
const uploadsDir = path.join(__dirname, '..', 'uploads');

const filePaths = {
    users: path.join(dataDir, 'users.json'),
    categories: path.join(dataDir, 'categories.json'),
    documents: path.join(dataDir, 'documents.json'),
    comments: path.join(dataDir, 'comments.json'),
    contacts: path.join(dataDir, 'contacts.json'),
    site: path.join(dataDir, 'site.json')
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
    stats: {
        totalViews: 0
    },
    homeContent: {
        heroTitle: 'Website chia sẻ tài liệu cho sinh viên',
        heroText: 'Quản lý tài khoản, phân loại tài liệu theo danh mục, xem nội dung tóm tắt và tải lên các tệp học tập PDF, DOCX, PPTX.',
        aboutTitle: 'Giới thiệu về website',
        aboutText: 'Đây là không gian chia sẻ tài liệu học tập cho sinh viên với mục tiêu giúp việc tìm kiếm, lưu trữ và đóng góp tài liệu trở nên thuận tiện hơn.',
        contactTitle: 'Thông tin liên hệ',
        contactText: 'Nếu bạn cần hỗ trợ hoặc muốn đóng góp thêm nội dung cho kho tài liệu, hãy để lại thông tin bên cạnh để nhóm quản trị phản hồi.',
        contactEmail: 'docs-share@example.com',
        contactPhone: '0123 456 789',
        contactAddress: 'Khu học tập sinh viên, TP. Hồ Chí Minh'
    },
    adPopup: {
        enabled: true,
        title: 'Ưu đãi tài liệu premium',
        message: 'Nhận ngay bộ mẫu slide và đề cương ôn tập mới nhất dành cho sinh viên ngành CNTT.',
        buttonText: 'Xem ngay',
        buttonLink: '/documents'
    }
};

async function ensureDirectory(directoryPath) {
    await fs.mkdir(directoryPath, { recursive: true });
}

async function ensureFile(filePath, defaultValue) {
    try {
        await fs.access(filePath);
    } catch (error) {
        await fs.writeFile(filePath, JSON.stringify(defaultValue, null, 4), 'utf8');
    }
}

async function readJson(filePath) {
    const content = await fs.readFile(filePath, 'utf8');
    return JSON.parse(content);
}

async function writeJson(filePath, data) {
    await fs.writeFile(filePath, JSON.stringify(data, null, 4), 'utf8');
}

async function seedUsers() {
    const users = await readJson(filePaths.users);

    if (users.length > 0) {
        return;
    }

    const adminPassword = await bcrypt.hash('123456', 10);
    const userPassword = await bcrypt.hash('123456', 10);

    await writeJson(filePaths.users, [
        {
            id: randomUUID(),
            fullName: 'Quản trị viên',
            username: 'admin',
            password: adminPassword,
            role: 'admin',
            createdAt: new Date().toISOString()
        },
        {
            id: randomUUID(),
            fullName: 'Người dùng mẫu',
            username: 'user',
            password: userPassword,
            role: 'user',
            createdAt: new Date().toISOString()
        }
    ]);
}

async function seedCategories() {
    const categories = await readJson(filePaths.categories);

    if (categories.length === 0) {
        await writeJson(filePaths.categories, categorySeeds);
    }
}

async function seedDocuments() {
    const documents = await readJson(filePaths.documents);
    const categories = await getCategories();

    if (documents.length > 0) {
        return;
    }

    await writeJson(filePaths.documents, [
        {
            id: randomUUID(),
            title: 'Tổng hợp đề cương Lập trình Web',
            subject: 'Lập trình Web',
            categoryId: 'co-so-nganh',
            categoryName: categories.find((item) => item.id === 'co-so-nganh').title,
            description: 'Bộ đề cương ngắn gọn cho phần HTML, CSS, JavaScript và Express.',
            content: 'Tài liệu tóm tắt kiến thức nền tảng để ôn thi cuối kỳ môn Lập trình Web.',
            originalFileName: 'de-cuong-lap-trinh-web.pdf',
            storedFileName: '',
            mimeType: 'application/pdf',
            fileSize: 0,
            uploader: 'admin',
            viewCount: 0,
            createdAt: new Date().toISOString()
        },
        {
            id: randomUUID(),
            title: 'Slide nhập môn UI/UX',
            subject: 'UI/UX',
            categoryId: 'kien-thuc-bo-tro',
            categoryName: categories.find((item) => item.id === 'kien-thuc-bo-tro').title,
            description: 'Slide giới thiệu hành trình thiết kế trải nghiệm người dùng.',
            content: 'Gồm các khái niệm wireframe, prototype, heuristic và kiểm thử khả dụng.',
            originalFileName: 'slide-ui-ux.pptx',
            storedFileName: '',
            mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            fileSize: 0,
            uploader: 'admin',
            viewCount: 0,
            createdAt: new Date().toISOString()
        }
    ]);
}

async function seedComments() {
    const comments = await readJson(filePaths.comments);

    if (comments.length === 0) {
        await writeJson(filePaths.comments, []);
    }
}

async function seedContacts() {
    const contacts = await readJson(filePaths.contacts);

    if (contacts.length === 0) {
        await writeJson(filePaths.contacts, []);
    }
}

async function seedSite() {
    const siteData = await readJson(filePaths.site);

    if (Object.keys(siteData).length === 0) {
        await writeJson(filePaths.site, defaultSiteData);
        return;
    }

    const mergedSiteData = {
        ...defaultSiteData,
        ...siteData,
        stats: {
            ...defaultSiteData.stats,
            ...(siteData.stats || {})
        },
        homeContent: {
            ...defaultSiteData.homeContent,
            ...(siteData.homeContent || {})
        },
        adPopup: {
            ...defaultSiteData.adPopup,
            ...(siteData.adPopup || {})
        }
    };

    await writeJson(filePaths.site, mergedSiteData);
}

async function migrateDocuments() {
    const categories = await getCategories();
    const documents = await readJson(filePaths.documents);

    const migratedDocuments = documents.map((document) => {
        const category = categories.find((item) => item.id === document.categoryId);

        return {
            ...document,
            categoryName: document.categoryName || (category ? category.title : 'Chưa phân loại'),
            viewCount: Number.isFinite(document.viewCount) ? document.viewCount : 0
        };
    });

    await writeJson(filePaths.documents, migratedDocuments);
}

async function ensureSeedData() {
    await ensureDirectory(dataDir);
    await ensureDirectory(uploadsDir);
    await ensureFile(filePaths.users, []);
    await ensureFile(filePaths.categories, []);
    await ensureFile(filePaths.documents, []);
    await ensureFile(filePaths.comments, []);
    await ensureFile(filePaths.contacts, []);
    await ensureFile(filePaths.site, {});
    await seedUsers();
    await seedCategories();
    await seedDocuments();
    await seedComments();
    await seedContacts();
    await seedSite();
    await migrateDocuments();
}

async function getUsers() {
    return readJson(filePaths.users);
}

async function getCategories() {
    return readJson(filePaths.categories);
}

async function getDocuments() {
    const documents = await readJson(filePaths.documents);
    return documents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function getDocumentById(id) {
    const documents = await getDocuments();
    return documents.find((item) => item.id === id) || null;
}

async function createUser(user) {
    const users = await getUsers();
    const newUser = {
        id: randomUUID(),
        ...user,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    await writeJson(filePaths.users, users);

    return newUser;
}

async function createDocument(document) {
    const documents = await getDocuments();
    const filePath = path.join(uploadsDir, document.storedFileName);

    await fs.writeFile(filePath, document.fileBuffer);

    const newDocument = {
        id: randomUUID(),
        title: document.title,
        subject: document.subject,
        categoryId: document.categoryId,
        categoryName: document.categoryName,
        description: document.description,
        content: document.content,
        originalFileName: document.originalFileName,
        storedFileName: document.storedFileName,
        mimeType: document.mimeType,
        fileSize: document.fileSize,
        uploader: document.uploader,
        viewCount: 0,
        createdAt: new Date().toISOString()
    };

    documents.push(newDocument);
    await writeJson(filePaths.documents, documents);

    return newDocument;
}

async function updateDocument(id, payload) {
    const categories = await getCategories();
    const documents = await getDocuments();
    const index = documents.findIndex((item) => item.id === id);

    if (index === -1) {
        return null;
    }

    const nextCategory = categories.find((item) => item.id === payload.categoryId) || null;
    documents[index] = {
        ...documents[index],
        title: payload.title,
        subject: payload.subject,
        description: payload.description,
        content: payload.content,
        categoryId: payload.categoryId,
        categoryName: nextCategory ? nextCategory.title : documents[index].categoryName
    };

    await writeJson(filePaths.documents, documents);
    return documents[index];
}

async function incrementDocumentView(id) {
    const documents = await getDocuments();
    const index = documents.findIndex((item) => item.id === id);

    if (index === -1) {
        return null;
    }

    documents[index].viewCount = (documents[index].viewCount || 0) + 1;
    await writeJson(filePaths.documents, documents);

    return documents[index];
}

async function deleteDocument(id) {
    const documents = await getDocuments();
    const document = documents.find((item) => item.id === id);

    if (!document) {
        return false;
    }

    const filteredDocuments = documents.filter((item) => item.id !== id);
    await writeJson(filePaths.documents, filteredDocuments);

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

    const comments = await getComments();
    const filteredComments = comments.filter((item) => item.documentId !== id);
    await writeJson(filePaths.comments, filteredComments);

    return true;
}

async function getComments() {
    const comments = await readJson(filePaths.comments);
    return comments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function getCommentsByDocumentId(documentId) {
    const comments = await getComments();
    return comments.filter((item) => item.documentId === documentId);
}

async function createComment(comment) {
    const comments = await getComments();
    const newComment = {
        id: randomUUID(),
        ...comment,
        createdAt: new Date().toISOString()
    };

    comments.push(newComment);
    await writeJson(filePaths.comments, comments);

    return newComment;
}

async function deleteComment(id) {
    const comments = await getComments();
    const nextComments = comments.filter((item) => item.id !== id);
    const deleted = nextComments.length !== comments.length;
    await writeJson(filePaths.comments, nextComments);
    return deleted;
}

async function getContacts() {
    const contacts = await readJson(filePaths.contacts);
    return contacts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

async function createContact(contact) {
    const contacts = await getContacts();
    const newContact = {
        id: randomUUID(),
        ...contact,
        createdAt: new Date().toISOString()
    };

    contacts.push(newContact);
    await writeJson(filePaths.contacts, contacts);

    return newContact;
}

async function getSiteData() {
    return readJson(filePaths.site);
}

async function updateSiteData(payload) {
    const current = await getSiteData();
    const nextSiteData = {
        ...current,
        ...payload,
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

    await writeJson(filePaths.site, nextSiteData);
    return nextSiteData;
}

async function incrementSiteViews() {
    const siteData = await getSiteData();
    siteData.stats.totalViews = (siteData.stats.totalViews || 0) + 1;
    await writeJson(filePaths.site, siteData);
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
    getUsers,
    createComment,
    createContact,
    createDocument,
    createUser,
    deleteComment,
    deleteDocument,
    incrementDocumentView,
    incrementSiteViews,
    updateDocument,
    updateSiteData
};
