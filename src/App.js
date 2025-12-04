import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:3001/blogs';

function App() {
  const [blogs, setBlogs] = useState([]);
  const [filteredBlogs, setFilteredBlogs] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [formData, setFormData] = useState({
    category: '',
    title: '',
    blogger_name: '',
    image: '',
    description: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = ['Entertainment', 'Technology', 'Sports', 'Business', 'Health', 'Science'];

  useEffect(() => {
    fetchBlogs();
  }, []);

  useEffect(() => {
    if (selectedCategory === 'All') {
      setFilteredBlogs(blogs);
    } else {
      setFilteredBlogs(blogs.filter(blog => blog.category === selectedCategory));
    }
  }, [selectedCategory, blogs]);

  const fetchBlogs = async () => {
    try {
      const response = await axios.get(API_URL);
      setBlogs(response.data);
    } catch (error) {
      console.error('Error fetching blogs:', error);
      alert('Please make sure JSON Server is running on port 3001');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }

    if (!formData.title || formData.title.trim().length < 3) {
      newErrors.title = 'Title must be at least 3 characters';
    }

    if (!formData.blogger_name || formData.blogger_name.trim().length < 3) {
      newErrors.blogger_name = 'Blogger name must be at least 3 characters';
    }

    if (!formData.image || formData.image.trim() === '') {
      newErrors.image = 'Please provide an image URL';
    } else if (!isValidURL(formData.image)) {
      newErrors.image = 'Please provide a valid URL';
    }

    if (!formData.description || formData.description.trim().length < 3) {
      newErrors.description = 'Description must be at least 3 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidURL = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const newBlog = {
        ...formData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString()
      };
      
      await axios.post(API_URL, newBlog);
      
      setFormData({
        category: '',
        title: '',
        blogger_name: '',
        image: '',
        description: ''
      });
      setErrors({});
      
      fetchBlogs();
      alert('Blog added successfully!');
    } catch (error) {
      console.error('Error adding blog:', error);
      alert('Error adding blog. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (selectedBlog) {
    return (
      <div className="blog-detail-container">
        <div className="blog-detail-content">
          <button
            onClick={() => setSelectedBlog(null)}
            className="back-button"
          >
            ← Back to Blogs
          </button>
          
          <div className="blog-detail-card">
            <img 
              src={selectedBlog.image} 
              alt={selectedBlog.title}
              className="blog-detail-image"
              onError={(e) => e.target.src = 'https://via.placeholder.com/800x400?text=Image+Not+Found'}
            />
            <div className="blog-detail-body">
              <span className="blog-category-badge">
                {selectedBlog.category}
              </span>
              <h1 className="blog-detail-title">{selectedBlog.title}</h1>
              <p className="blog-detail-meta">
                By <span className="author-name">{selectedBlog.blogger_name}</span>
                {selectedBlog.createdAt && (
                  <span className="blog-date">
                    {' • '}{new Date(selectedBlog.createdAt).toLocaleDateString()}
                  </span>
                )}
              </p>
              <div className="blog-detail-description">
                {selectedBlog.description}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="main-content">
        <h1 className="app-title">Blog Application</h1>
        
        <div className="form-container">
          <h2 className="section-title">Add New Blog</h2>
          <div className="form-wrapper" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className={`form-input ${errors.category ? 'input-error' : ''}`}
              >
                <option value="">Select a category</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.category && (
                <p className="error-message">{errors.category}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Title * (min 3 characters)</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Enter blog title"
                className={`form-input ${errors.title ? 'input-error' : ''}`}
              />
              {errors.title && (
                <p className="error-message">{errors.title}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Blogger Name * (min 3 characters)</label>
              <input
                type="text"
                name="blogger_name"
                value={formData.blogger_name}
                onChange={handleInputChange}
                placeholder="Enter blogger name"
                className={`form-input ${errors.blogger_name ? 'input-error' : ''}`}
              />
              {errors.blogger_name && (
                <p className="error-message">{errors.blogger_name}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Image URL *</label>
              <input
                type="text"
                name="image"
                value={formData.image}
                onChange={handleInputChange}
                placeholder="https://example.com/image.jpg"
                className={`form-input ${errors.image ? 'input-error' : ''}`}
              />
              {errors.image && (
                <p className="error-message">{errors.image}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Description * (min 3 characters)</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Enter blog description"
                rows="4"
                className={`form-input form-textarea ${errors.description ? 'input-error' : ''}`}
              />
              {errors.description && (
                <p className="error-message">{errors.description}</p>
              )}
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="submit-button"
            >
              {isSubmitting ? 'Adding Blog...' : 'Add Blog'}
            </button>
          </div>
        </div>

        <div className="filter-container">
          <h2 className="section-title">Filter by Category</h2>
          <div className="filter-buttons">
            <button
              onClick={() => setSelectedCategory('All')}
              className={`filter-button ${selectedCategory === 'All' ? 'active' : ''}`}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`filter-button ${selectedCategory === cat ? 'active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="blog-list-container">
          <h2 className="section-title">
            All Blogs {selectedCategory !== 'All' && `- ${selectedCategory}`}
          </h2>
          
          {filteredBlogs.length === 0 ? (
            <p className="no-blogs-message">
              No blogs found. {selectedCategory !== 'All' && 'Try selecting a different category.'}
            </p>
          ) : (
            <div className="blog-grid">
              {filteredBlogs.map(blog => (
                <div key={blog.id} className="blog-card">
                  <img 
                    src={blog.image} 
                    alt={blog.title}
                    className="blog-image"
                    onError={(e) => e.target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found'}
                  />
                  <div className="blog-card-body">
                    <span className="blog-category-tag">
                      {blog.category}
                    </span>
                    <h3 className="blog-title">{blog.title}</h3>
                    <p className="blog-author">By {blog.blogger_name}</p>
                    <p className="blog-description">
                      {blog.description.length > 120 
                        ? blog.description.substring(0, 120) + '...' 
                        : blog.description}
                    </p>
                    <button
                      onClick={() => setSelectedBlog(blog)}
                      className="read-more-button"
                    >
                      Read More →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;