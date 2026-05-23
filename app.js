const express = require('express');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcrypt');
const { randomUUID } = require('crypto');

const {
    filePaths,
    ensureSeedData,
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
} = require('./lib/database');

const app = express();
const PORT = 3000;
const ALLOWED_EXTENSIONS = ['pdf', 'docx', 'pptx'];
const MAX_FILE_SIZE = 10 * 1024 * 1024;

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(express.json({ limit: '20mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(session({
    secret: 'doc-share-secret-key',
    resave: false,
    saveUninitialized: false
}));

app.use(async (req, res, next) => {
    try {
        await ensureSeedData();
        res.locals.user = req.session.user || null;
        res.locals.categories = await getCategories();
        res.locals.siteData = await getSiteData();
        next();
    } catch (error) {
        next(error);
    }
});

function normalizeText(value) {
    return (value || '').trim();
}

function normalizeBoolean(value) {
    return value === 'true' || value === 'on' || value === true;
}

function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    next();
}

function requireAdmin(req, res, next) {
    if (!req.session.user || req.session.user.role !== 'admin') {
        return res.redirect('/login');
    }

    next();
}

function getExtension(fileName) {
    return fileName.split('.').pop().toLowerCase();
}

async function trackSiteView(req, res, next) {
    try {
        await incrementSiteViews();
        next();
    } catch (error) {
        next(error);
    }
}

function averageRating(comments) {
    if (comments.length === 0) {
        return 0;
    }

    const total = comments.reduce((sum, item) => sum + Number(item.rating || 0), 0);
    return total / comments.length;
}

app.get('/', trackSiteView, async (req, res, next) => {
    try {
        const categories = await getCategories();
        const documentItems = (await getDocuments()).slice(0, 6);
        const homeContent = res.locals.siteData.homeContent;
        const adPopup = res.locals.siteData.adPopup;

        res.render('home', {
            categories,
            documentItems,
            homeContent,
            adPopup,
            contactSuccess: req.query.contactSuccess || null,
            contactError: null
        });
    } catch (error) {
        next(error);
    }
});

app.post('/contact', async (req, res, next) => {
    try {
        const name = normalizeText(req.body.name);
        const email = normalizeText(req.body.email);
        const message = normalizeText(req.body.message);

        if (!name || !email || !message) {
            const categories = await getCategories();
            const documentItems = (await getDocuments()).slice(0, 6);

            return res.status(400).render('home', {
                categories,
                documentItems,
                homeContent: res.locals.siteData.homeContent,
                adPopup: res.locals.siteData.adPopup,
                contactSuccess: null,
                contactError: 'Vui lòng nhập đầy đủ họ tên, email và nội dung liên hệ.'
            });
        }

        await createContact({
            name,
            email,
            message
        });

        res.redirect('/?contactSuccess=Đã gửi ý kiến liên hệ thành công.');
    } catch (error) {
        next(error);
    }
});

app.get('/documents', trackSiteView, async (req, res, next) => {
    try {
        const keyword = normalizeText(req.query.q).toLowerCase();
        const categoryId = normalizeText(req.query.category);
        const categories = await getCategories();
        const documentItems = await getDocuments();

        const filteredDocuments = documentItems.filter((item) => {
            const matchCategory = !categoryId || item.categoryId === categoryId;
            const searchable = [
                item.title,
                item.subject,
                item.description,
                item.content
            ].join(' ').toLowerCase();
            const matchKeyword = !keyword || searchable.includes(keyword);

            return matchCategory && matchKeyword;
        });

        res.render('documents', {
            categories,
            documentItems: filteredDocuments,
            filters: {
                q: req.query.q || '',
                category: categoryId
            }
        });
    } catch (error) {
        next(error);
    }
});

app.get('/documents/:id', trackSiteView, async (req, res, next) => {
    try {
        await incrementDocumentView(req.params.id);
        const documentItem = await getDocumentById(req.params.id);

        if (!documentItem) {
            return res.status(404).render('not-found', {
                message: 'Không tìm thấy tài liệu bạn yêu cầu.'
            });
        }

        const comments = await getCommentsByDocumentId(req.params.id);

        res.render('document-detail', {
            documentItem,
            comments,
            ratingAverage: averageRating(comments),
            ratingCount: comments.length,
            commentError: null,
            commentForm: {}
        });
    } catch (error) {
        next(error);
    }
});

app.post('/documents/:id/comments', async (req, res, next) => {
    try {
        const documentItem = await getDocumentById(req.params.id);

        if (!documentItem) {
            return res.status(404).render('not-found', {
                message: 'Không tìm thấy tài liệu để bình luận.'
            });
        }

        const name = normalizeText(req.body.name);
        const email = normalizeText(req.body.email);
        const content = normalizeText(req.body.content);
        const rating = Number(req.body.rating);

        if (!name || !email || !content || !Number.isInteger(rating) || rating < 1 || rating > 5) {
            const comments = await getCommentsByDocumentId(req.params.id);

            return res.status(400).render('document-detail', {
                documentItem,
                comments,
                ratingAverage: averageRating(comments),
                ratingCount: comments.length,
                commentError: 'Vui lòng nhập đầy đủ tên, email, nội dung và điểm đánh giá từ 1 đến 5.',
                commentForm: req.body
            });
        }

        await createComment({
            documentId: documentItem.id,
            documentTitle: documentItem.title,
            name,
            email,
            content,
            rating
        });

        res.redirect(`/documents/${documentItem.id}#comments`);
    } catch (error) {
        next(error);
    }
});

app.get('/upload', requireAuth, trackSiteView, async (req, res) => {
    res.render('upload', {
        error: null,
        success: req.query.success || null,
        formData: {}
    });
});

app.post('/upload', requireAuth, async (req, res, next) => {
    try {
        const title = normalizeText(req.body.title);
        const subject = normalizeText(req.body.subject);
        const categoryId = normalizeText(req.body.categoryId);
        const description = normalizeText(req.body.description);
        const content = normalizeText(req.body.content);
        const fileName = normalizeText(req.body.fileName);
        const mimeType = normalizeText(req.body.mimeType);
        const fileData = req.body.fileData || '';

        if (!title || !subject || !categoryId || !description || !content || !fileName || !fileData) {
            return res.status(400).render('upload', {
                error: 'Vui lòng nhập đầy đủ thông tin và chọn tệp tài liệu.',
                success: null,
                formData: req.body
            });
        }

        const extension = getExtension(fileName);

        if (!ALLOWED_EXTENSIONS.includes(extension)) {
            return res.status(400).render('upload', {
                error: 'Chỉ hỗ trợ tệp PDF, DOCX hoặc PPTX.',
                success: null,
                formData: req.body
            });
        }

        const buffer = Buffer.from(fileData, 'base64');

        if (buffer.length > MAX_FILE_SIZE) {
            return res.status(400).render('upload', {
                error: 'Kích thước tệp vượt quá 10MB.',
                success: null,
                formData: req.body
            });
        }

        const category = res.locals.categories.find((item) => item.id === categoryId);

        if (!category) {
            return res.status(400).render('upload', {
                error: 'Danh mục không hợp lệ.',
                success: null,
                formData: req.body
            });
        }

        const storedFileName = `${randomUUID()}.${extension}`;

        await createDocument({
            title,
            subject,
            categoryId,
            categoryName: category.title,
            description,
            content,
            originalFileName: fileName,
            storedFileName,
            mimeType,
            fileBuffer: buffer,
            fileSize: buffer.length,
            uploader: req.session.user.username
        });

        res.redirect('/upload?success=Tải tài liệu lên thành công.');
    } catch (error) {
        next(error);
    }
});

app.get('/download/:id', async (req, res, next) => {
    try {
        const documentItem = await getDocumentById(req.params.id);

        if (!documentItem) {
            return res.status(404).render('not-found', {
                message: 'Tài liệu không tồn tại để tải xuống.'
            });
        }

        if (!documentItem.storedFileName) {
            return res.status(400).render('not-found', {
                message: 'Tài liệu mẫu này chưa có tệp vật lý để tải xuống.'
            });
        }

        const filePath = path.join(__dirname, 'uploads', documentItem.storedFileName);
        res.download(filePath, documentItem.originalFileName);
    } catch (error) {
        next(error);
    }
});

app.get('/admin', requireAdmin, trackSiteView, async (req, res, next) => {
    try {
        const siteData = await getSiteData();
        const documentItems = await getDocuments();
        const comments = await getComments();
        const contacts = await getContacts();

        res.render('admin-dashboard', {
            siteData,
            documentItems,
            comments,
            contacts,
            dataFilePaths: filePaths
        });
    } catch (error) {
        next(error);
    }
});

app.get('/admin/content', requireAdmin, trackSiteView, async (req, res, next) => {
    try {
        res.render('admin-content', {
            siteData: await getSiteData(),
            success: req.query.success || null
        });
    } catch (error) {
        next(error);
    }
});

app.post('/admin/content', requireAdmin, async (req, res, next) => {
    try {
        await updateSiteData({
            homeContent: {
                heroTitle: normalizeText(req.body.heroTitle),
                heroText: normalizeText(req.body.heroText),
                aboutTitle: normalizeText(req.body.aboutTitle),
                aboutText: normalizeText(req.body.aboutText),
                contactTitle: normalizeText(req.body.contactTitle),
                contactText: normalizeText(req.body.contactText),
                contactEmail: normalizeText(req.body.contactEmail),
                contactPhone: normalizeText(req.body.contactPhone),
                contactAddress: normalizeText(req.body.contactAddress)
            },
            adPopup: {
                enabled: normalizeBoolean(req.body.adEnabled),
                title: normalizeText(req.body.adTitle),
                message: normalizeText(req.body.adMessage),
                buttonText: normalizeText(req.body.adButtonText),
                buttonLink: normalizeText(req.body.adButtonLink)
            }
        });

        res.redirect('/admin/content?success=Cập nhật nội dung thành công.');
    } catch (error) {
        next(error);
    }
});

app.get('/admin/documents', requireAdmin, trackSiteView, async (req, res, next) => {
    try {
        res.render('admin-documents', {
            documentItems: await getDocuments(),
            success: req.query.success || null
        });
    } catch (error) {
        next(error);
    }
});

app.post('/admin/documents/:id/update', requireAdmin, async (req, res, next) => {
    try {
        const updated = await updateDocument(req.params.id, {
            title: normalizeText(req.body.title),
            subject: normalizeText(req.body.subject),
            description: normalizeText(req.body.description),
            content: normalizeText(req.body.content),
            categoryId: normalizeText(req.body.categoryId)
        });

        if (!updated) {
            return res.status(404).render('not-found', {
                message: 'Không tìm thấy tài liệu để cập nhật.'
            });
        }

        res.redirect('/admin/documents?success=Đã cập nhật tài liệu.');
    } catch (error) {
        next(error);
    }
});

app.post('/admin/documents/:id/delete', requireAdmin, async (req, res, next) => {
    try {
        const deleted = await deleteDocument(req.params.id);

        if (!deleted) {
            return res.status(404).render('not-found', {
                message: 'Không tìm thấy tài liệu để xóa.'
            });
        }

        res.redirect('/admin/documents?success=Đã xóa tài liệu.');
    } catch (error) {
        next(error);
    }
});

app.get('/admin/comments', requireAdmin, trackSiteView, async (req, res, next) => {
    try {
        res.render('admin-comments', {
            comments: await getComments(),
            success: req.query.success || null
        });
    } catch (error) {
        next(error);
    }
});

app.post('/admin/comments/:id/delete', requireAdmin, async (req, res, next) => {
    try {
        await deleteComment(req.params.id);
        res.redirect('/admin/comments?success=Đã xóa bình luận.');
    } catch (error) {
        next(error);
    }
});

app.get('/login', trackSiteView, (req, res) => {
    res.render('login', {
        error: null
    });
});

app.post('/login', async (req, res, next) => {
    try {
        const username = normalizeText(req.body.username);
        const password = req.body.password || '';
        const users = await getUsers();
        const user = users.find((item) => item.username === username);

        if (!user) {
            return res.status(400).render('login', {
                error: 'Sai tên đăng nhập hoặc mật khẩu.'
            });
        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.status(400).render('login', {
                error: 'Sai tên đăng nhập hoặc mật khẩu.'
            });
        }

        req.session.user = {
            id: user.id,
            username: user.username,
            role: user.role
        };

        res.redirect(user.role === 'admin' ? '/admin' : '/');
    } catch (error) {
        next(error);
    }
});

app.get('/register', trackSiteView, (req, res) => {
    res.render('register', {
        error: null,
        formData: {}
    });
});

app.post('/register', async (req, res, next) => {
    try {
        const fullName = normalizeText(req.body.fullName);
        const username = normalizeText(req.body.username);
        const password = req.body.password || '';
        const confirmPassword = req.body.confirmPassword || '';

        if (!fullName || !username || !password || !confirmPassword) {
            return res.status(400).render('register', {
                error: 'Vui lòng nhập đầy đủ thông tin đăng ký.',
                formData: req.body
            });
        }

        if (password.length < 6) {
            return res.status(400).render('register', {
                error: 'Mật khẩu phải có ít nhất 6 ký tự.',
                formData: req.body
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).render('register', {
                error: 'Mật khẩu xác nhận không khớp.',
                formData: req.body
            });
        }

        const existingUser = (await getUsers()).find((item) => item.username === username);

        if (existingUser) {
            return res.status(400).render('register', {
                error: 'Tên đăng nhập đã tồn tại.',
                formData: req.body
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await createUser({
            fullName,
            username,
            password: hashedPassword,
            role: 'user'
        });

        res.redirect('/login');
    } catch (error) {
        next(error);
    }
});

app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

app.use((error, req, res, next) => {
    console.error(error);

    if (res.headersSent) {
        return next(error);
    }

    res.status(500).render('not-found', {
        message: 'Có lỗi xảy ra trong quá trình xử lý. Vui lòng thử lại.'
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
