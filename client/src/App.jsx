import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

function App() {
  const [authMode, setAuthMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [productForm, setProductForm] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    image: '',
    rating: 4.5,
    inStock: true,
    features: ''
  });
  const [editingProductId, setEditingProductId] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [recommendLoading, setRecommendLoading] = useState(false);
  const [selectedRecommendation, setSelectedRecommendation] = useState(null);

  const token = useMemo(() => localStorage.getItem('token'), []);

  useEffect(() => {
    const initialize = async () => {
      if (token) {
        await Promise.all([loadUser(), loadProducts()]);
      }
      setLoading(false);
    };

    initialize();
  }, [token]);

  const authHeader = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`
    }
  });

  async function loadUser() {
    try {
      const response = await api.get('/auth/me', authHeader());
      setUser(response.data.user);
    } catch (error) {
      handleLogout();
    }
  }

  async function loadProducts() {
    try {
      const response = await api.get('/products');
      setProducts(response.data.products || response.data);
    } catch (error) {
      setMessage('Unable to fetch products right now.');
    }
  }

  async function handleAuth(event) {
    event.preventDefault();
    try {
      const endpoint = authMode === 'login' ? '/auth/login' : '/auth/signup';
      const response = await api.post(endpoint, form);
      localStorage.setItem('token', response.data.token);
      setUser(response.data.user);
      setMessage(authMode === 'login' ? 'Welcome back!' : 'Account created successfully!');
      await loadProducts();
      setForm({ name: '', email: '', password: '' });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Authentication failed.');
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    setUser(null);
    setProducts([]);
    setMessage('Logged out successfully.');
  }

  function resetProductForm() {
    setProductForm({
      name: '',
      category: '',
      price: '',
      description: '',
      image: '',
      rating: 4.5,
      inStock: true,
      features: ''
    });
    setEditingProductId(null);
  }

  async function handleProductSubmit(event) {
    event.preventDefault();
    try {
      const payload = {
        ...productForm,
        price: Number(productForm.price),
        rating: Number(productForm.rating),
        features: productForm.features.split(',').map((item) => item.trim()).filter(Boolean)
      };

      if (editingProductId) {
        await api.put(`/products/${editingProductId}`, payload, authHeader());
        setMessage('Product updated successfully.');
      } else {
        await api.post('/products', payload, authHeader());
        setMessage('Product created successfully.');
      }

      resetProductForm();
      await loadProducts();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Product action failed.');
    }
  }

  async function handleDeleteProduct(id) {
    try {
      await api.delete(`/products/${id}`, authHeader());
      setMessage('Product removed.');
      await loadProducts();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to delete the product.');
    }
  }

  function startEdit(product) {
    setEditingProductId(product._id);
    setProductForm({
      name: product.name,
      category: product.category,
      price: product.price,
      description: product.description,
      image: product.image,
      rating: product.rating,
      inStock: product.inStock,
      features: product.features?.join(', ') || ''
    });
  }

  async function fetchRecommendations() {
    setRecommendLoading(true);
    try {
      const response = await api.get('/ai/recommendations', authHeader());
      setRecommendations(response.data.recommendations || []);
      setMessage('AI recommendations are ready.');
    } catch (error) {
      setMessage(error.response?.data?.message || 'AI recommendation service is unavailable.');
    } finally {
      setRecommendLoading(false);
    }
  }

  if (loading) {
    return <div className="app-shell"><div className="card"><p>Loading your dashboard...</p></div></div>;
  }

  return (
    <div className="app-shell">
      <header className="hero-card">
        <div>
          <p className="eyebrow">AI product experience</p>
          <h1>AI Product Recommender</h1>
          <p>Create products, let the mock AI suggest standout picks, and keep everything connected to MongoDB.</p>
        </div>
        {user ? (
          <button className="ghost-btn" onClick={handleLogout}>Logout</button>
        ) : null}
      </header>

      {message ? <div className="notice">{message}</div> : null}

      {!user ? (
        <section className="card auth-card">
          <div className="auth-toggle">
            <button className={authMode === 'login' ? 'toggle active' : 'toggle'} onClick={() => setAuthMode('login')}>
              Login
            </button>
            <button className={authMode === 'signup' ? 'toggle active' : 'toggle'} onClick={() => setAuthMode('signup')}>
              Create account
            </button>
          </div>
          <form onSubmit={handleAuth} className="form-stack">
            {authMode === 'signup' ? (
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Your name"
                required
              />
            ) : null}
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="Email address"
              required
            />
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="Password"
              required
            />
            <button className="primary-btn" type="submit">{authMode === 'login' ? 'Log in' : 'Sign up'}</button>
          </form>
        </section>
      ) : (
        <>
          <section className="card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Catalog control</p>
                <h2>{editingProductId ? 'Edit product' : 'Add a new product'}</h2>
              </div>
              {editingProductId ? <button className="ghost-btn" onClick={resetProductForm}>Cancel edit</button> : null}
            </div>
            <form onSubmit={handleProductSubmit} className="grid-form">
              <input value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} placeholder="Product name" required />
              <input value={productForm.category} onChange={(event) => setProductForm({ ...productForm, category: event.target.value })} placeholder="Category" required />
              <input type="number" step="0.01" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} placeholder="Price" required />
              <input type="number" step="0.1" value={productForm.rating} onChange={(event) => setProductForm({ ...productForm, rating: event.target.value })} placeholder="Rating" />
              <input value={productForm.image} onChange={(event) => setProductForm({ ...productForm, image: event.target.value })} placeholder="Image URL" />
              <input value={productForm.features} onChange={(event) => setProductForm({ ...productForm, features: event.target.value })} placeholder="Features (comma separated)" />
              <textarea value={productForm.description} onChange={(event) => setProductForm({ ...productForm, description: event.target.value })} placeholder="Short description" rows="3" required />
              <label className="checkbox-row">
                <input type="checkbox" checked={productForm.inStock} onChange={(event) => setProductForm({ ...productForm, inStock: event.target.checked })} />
                In stock
              </label>
              <button className="primary-btn" type="submit">{editingProductId ? 'Save changes' : 'Create product'}</button>
            </form>
          </section>

          <section className="card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Smart suggestions</p>
                <h2>Mock AI recommendations</h2>
              </div>
              <button className="primary-btn" onClick={fetchRecommendations} disabled={recommendLoading}>
                {recommendLoading ? 'Thinking...' : 'Get AI picks'}
              </button>
            </div>
            <div className="recommendation-grid">
              {recommendations.length === 0 ? <p>No recommendations yet. Tap the button to generate a fresh set.</p> : recommendations.map((recommendation) => (
                <div className="recommendation-card" key={recommendation._id}>
                  <h3>{recommendation.name}</h3>
                  <p>{recommendation.reason}</p>
                  <button className="ghost-btn" onClick={() => setSelectedRecommendation(recommendation)}>Why this pick?</button>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="section-header">
              <div>
                <p className="eyebrow">Live catalog</p>
                <h2>Products</h2>
              </div>
            </div>
            <div className="product-grid">
              {products.map((product) => (
                <article className="product-card" key={product._id}>
                  <div className="product-image" style={{ backgroundImage: `url(${product.image || 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80'})` }} />
                  <div className="product-content">
                    <div className="product-meta">
                      <span>{product.category}</span>
                      <span>{product.inStock ? 'In stock' : 'Out of stock'}</span>
                    </div>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                    <div className="price-row">
                      <strong>${product.price}</strong>
                      <span>⭐ {product.rating}</span>
                    </div>
                    <div className="product-actions">
                      <button className="ghost-btn" onClick={() => startEdit(product)}>Edit</button>
                      <button className="danger-btn" onClick={() => handleDeleteProduct(product._id)}>Delete</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {selectedRecommendation ? (
        <div className="modal-backdrop" onClick={() => setSelectedRecommendation(null)}>
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <h3>{selectedRecommendation.name}</h3>
            <p>{selectedRecommendation.reason}</p>
            <p className="muted">Confidence: {selectedRecommendation.confidence}%</p>
            <button className="primary-btn" onClick={() => setSelectedRecommendation(null)}>Close</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default App;
