// Logo upload and update logic (Keep this section for admin logo settings)
document.addEventListener('DOMContentLoaded', function() {
    // Note: The image element and upload input need to exist on the dashboard.html 
    // for this logic to work, but we are keeping it here as you provided it.
    const logoImg = document.getElementById('logo-img');
    const logoUpload = document.getElementById('logo-upload');
    
    const storedLogo = localStorage.getItem('customLogo');
    if (storedLogo && logoImg) {
        logoImg.src = storedLogo;
    }
    
    if (logoUpload) {
        logoUpload.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file && file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = function(evt) {
                    const dataUrl = evt.target.result;
                    if (logoImg) logoImg.src = dataUrl;
                    localStorage.setItem('customLogo', dataUrl);
                    // Reload other headers if they exist (for a multi-page app)
                    // You might need a more complex way to update all headers instantly
                };
                reader.readAsDataURL(file);
            }
        });
    }
});

const ADMIN_CREDENTIALS = {
    email: "timekidshosur01@gmail.com",
    password: "secretpassword"
};

const DUMMY_POSTS = [
    {
        id: 1,
        title: "T.I.M.E. Kids Preschool: The Smart Choice for Your Child's First Steps in Learning",
        shortDesc: "If you are a parent searching for the best preschool and Daycare, look no further than T.I.M.E. Kids Preschool offers a nurturing, safe and engaging start to your child's education journey. We are dedicated to laying a strong foundation...",
        content: "<h3>The Joy of Early Learning</h3><p>If you are a parent searching for the best preschool and Daycare, look no further than T.I.M.E. Kids Preschool offers a nurturing, safe and engaging start to your child's education journey. As a leading preschool, we are dedicated to laying a strong foundation through interactive and play-based learning.</p><p>We focus on all-round development, including cognitive, social, emotional, and physical skills. Our environment is designed to be a second home, fostering curiosity and a love for learning in every child. Join us!</p>",
        // Keep dummy links as they are, new posts will use Base64
        image: "https://via.placeholder.com/200x120/ffcc00/333333?text=KIDS+PLAY",
        imagePreview: "https://via.placeholder.com/80x50/ffcc00/333333?text=Play",
    },
    {
        id: 2,
        title: "Holistic Curriculum: Among the Best Preschools in India for All-Round Growth",
        shortDesc: "Our thoughtfully designed curriculum supports preschool for 2 years old children. We focus on cognitive, emotional, social, and physical development. A Holistic Curriculum for All-Round Growth is our motto...",
        content: "<h3>Our Specialized Programs</h3><p>Our thoughtfully designed curriculum supports preschool for 2 years old children. We focus on cognitive, emotional, social, and physical development. A Holistic Curriculum for All-Round Growth is our motto. Our specialized programs ensure that children are school-ready, confident, and prepared for future academic challenges.</p><p>We believe in learning through play, where every activity is an opportunity for discovery and growth. Experience the difference a quality early education makes!</p>",
        image: "https://via.placeholder.com/200x120/e62021/ffffff?text=Curriculum",
        imagePreview: "https://via.placeholder.com/80x50/e62021/ffffff?text=Learn",
    }
];

if (!localStorage.getItem('blogPosts')) {
    localStorage.setItem('blogPosts', JSON.stringify(DUMMY_POSTS));
    localStorage.setItem('nextBlogId', DUMMY_POSTS.length + 1);
}

let currentEditId = null;

function getBlogPosts() {
    return JSON.parse(localStorage.getItem('blogPosts')) || [];
}

function saveBlogPosts(posts) {
    localStorage.setItem('blogPosts', JSON.stringify(posts));
}

function checkAdminStatus() {
    return localStorage.getItem('isAdminLoggedIn') === 'true';
}

/**
 * Helper to convert a File object to a Base64 string (Data URL).
 * Used for storing images in localStorage.
 */
function convertToBase64(file) {
    return new Promise((resolve, reject) => {
        if (!file) {
            resolve(null);
            return;
        }
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

/* --- Login Page Logic --- */

window.togglePassword = function() {
    const passwordField = document.getElementById('password');
    const showPasswordCheckbox = document.getElementById('show-password');
    if (passwordField && showPasswordCheckbox) {
        passwordField.type = showPasswordCheckbox.checked ? 'text' : 'password';
    }
};

window.handleLogin = function(event) {
    event.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    if (email === ADMIN_CREDENTIALS.email && password === ADMIN_CREDENTIALS.password) {
        localStorage.setItem('isAdminLoggedIn', 'true');
        window.location.href = 'dashboard.html';
    } else {
        alert('Invalid Email or Password. Try the dummy credentials provided in the input fields.');
    }
};

/* --- Dashboard/Admin Logic (CRUD) --- */

window.handleLogout = function() {
    localStorage.removeItem('isAdminLoggedIn');
    window.location.href = 'login.html';
};

function initDashboard() {
    if (!checkAdminStatus()) {
        window.location.href = 'login.html';
        return;
    }

    const modal = document.getElementById('blog-modal');
    const form = document.getElementById('blog-form');

    document.getElementById('logout-btn')?.addEventListener('click', handleLogout);
    
    document.getElementById('add-blog-btn')?.addEventListener('click', () => {
        currentEditId = null;
        document.getElementById('modal-title').textContent = 'Add New Blog';
        form.reset();
        modal.style.display = 'block';
    });

    document.querySelectorAll('.close-btn, .close-btn-footer').forEach(btn => 
        btn.addEventListener('click', () => modal.style.display = 'none')
    );
    
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });

    form.addEventListener('submit', handleAddOrUpdateBlog);
    
    renderBlogList();
}

// ASYNCHRONOUS function to handle Create (Add) and Update (Edit)
async function handleAddOrUpdateBlog(event) {
    event.preventDefault();

    const title = document.getElementById('blog-title').value;
    const shortDesc = document.getElementById('blog-short-desc').value;
    const content = document.getElementById('blog-content').value;
    const imageFile = document.getElementById('blog-image-file').files[0];

    let posts = getBlogPosts();
    const modal = document.getElementById('blog-modal');
    
    // Convert image only if a file was selected
    let base64Image = null;
    if (imageFile) {
        try {
            base64Image = await convertToBase64(imageFile);
        } catch (e) {
            alert('Error processing image file. Try a smaller image.');
            return;
        }
    }


    if (currentEditId) {
        // UPDATE operation
        const postIndex = posts.findIndex(p => p.id === currentEditId);
        if (postIndex !== -1) {
            posts[postIndex].title = title;
            posts[postIndex].shortDesc = shortDesc;
            posts[postIndex].content = content;
            
            // Update image only if a new one was uploaded
            if (base64Image) {
                posts[postIndex].image = base64Image;
                posts[postIndex].imagePreview = base64Image;
            }
            alert('Blog updated successfully!');
        }
    } else {
        // CREATE operation
        if (!base64Image) {
            alert('Please select an image file for the new blog post.');
            return;
        }
        
        let nextId = parseInt(localStorage.getItem('nextBlogId'));
        const newPost = {
            id: nextId,
            title: title,
            shortDesc: shortDesc,
            content: content,
            // Store Base64 strings for both image and preview
            image: base64Image,
            imagePreview: base64Image, 
        };
        posts.unshift(newPost);
        localStorage.setItem('nextBlogId', nextId + 1);
        alert('New Blog added successfully! Check the main page.');
    }

    saveBlogPosts(posts);
    modal.style.display = 'none';
    renderBlogList();
    
    // Ensure the main page refreshes instantly if open (optional but nice)
    if (window.opener && typeof window.opener.loadBlogPosts === 'function') {
        window.opener.loadBlogPosts();
    }
}

window.editBlog = function(id) {
    const posts = getBlogPosts();
    const post = posts.find(p => p.id === id);
    if (!post) return;

    currentEditId = id;
    document.getElementById('modal-title').textContent = 'Edit Blog Post';
    
    document.getElementById('blog-title').value = post.title;
    document.getElementById('blog-short-desc').value = post.shortDesc;
    document.getElementById('blog-content').value = post.content;
    
    // Clear file input for security (user must re-select to change)
    document.getElementById('blog-image-file').value = null;

    document.getElementById('blog-modal').style.display = 'block';
};

window.deleteBlog = function(id) {
    if (confirm('Are you sure you want to delete this blog post?')) {
        let posts = getBlogPosts();
        posts = posts.filter(post => post.id !== id);
        saveBlogPosts(posts);
        renderBlogList();
    }
};

function renderBlogList() {
    const blogListBody = document.getElementById('blog-list');
    if (!blogListBody) return;

    blogListBody.innerHTML = '';
    const posts = getBlogPosts();

    posts.forEach(post => {
        const row = blogListBody.insertRow();
        row.innerHTML = `
            <td>${post.id}</td>
            <td><img src="${post.imagePreview}" alt="Post Image"></td>
            <td>${post.title}</td>
            <td>${post.shortDesc.substring(0, 100)}...</td>
            <td class="action-btns">
                <button class="edit-btn" onclick="editBlog(${post.id})">Edit</button>
                <button class="delete-btn" onclick="deleteBlog(${post.id})">Delete</button>
            </td>
        `;
    });
}

/* --- Main Blog Page Logic --- */

window.loadBlogPosts = function() {
    const container = document.getElementById('blog-posts-container');
    if (!container) return;

    container.innerHTML = '';
    const posts = getBlogPosts();

    if (posts.length === 0) {
        container.innerHTML = '<p style="text-align: center; font-size: 1.5em; color: #888;">No recent blog posts available.</p>';
        return;
    }

    posts.forEach(post => {
        const article = document.createElement('article');
        article.className = 'blog-post';
        article.innerHTML = `
            <div class="blog-image-container">
                <img src="${post.image}" alt="${post.title}">
            </div>
            <div class="blog-content-preview">
                <h3>${post.title}</h3>
                <p class="short-desc">${post.shortDesc}</p>
                <div class="full-content" style="display: none;">
                    ${post.content}
                </div>
                <a href="#" class="read-more">Read More...</a>
            </div>
        `;
        container.appendChild(article);
    });

    container.querySelectorAll('.read-more').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const preview = this.closest('.blog-content-preview');
            const fullContentDiv = preview.querySelector('.full-content');
            const shortDescP = preview.querySelector('.short-desc');

            if (fullContentDiv.style.display === 'none') {
                fullContentDiv.style.display = 'block';
                shortDescP.style.display = 'none';
                this.textContent = 'Read Less...';
            } else {
                fullContentDiv.style.display = 'none';
                shortDescP.style.display = 'block';
                this.textContent = 'Read More...';
            }
        });
    });
};