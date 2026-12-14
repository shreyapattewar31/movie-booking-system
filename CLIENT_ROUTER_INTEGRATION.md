# Client Router Integration Guide

Add these routes to your client `App.jsx` or main router file:

## Import Statements

```jsx
import Blogs from './pages/Blogs';
import BlogDetail from './pages/BlogDetail';
import Profile from './pages/Profile';
import SeoLanding from './pages/SeoLanding';
import { ProtectedRoute } from './components/ProtectedRoute'; // if you have one
```

## Route Configuration

Add these routes to your React Router configuration:

```jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Existing routes... */}
        
        {/* New Blog Routes */}
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/blogs/:slug" element={<BlogDetail />} />
        
        {/* User Profile (Protected) */}
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        
        {/* SEO Landing Pages */}
        <Route path="/movies-in/:value" element={<SeoLanding type="movies-in" />} />
        <Route path="/genre/:value" element={<SeoLanding type="genre" />} />
        <Route path="/format/:value" element={<SeoLanding type="format" />} />
        <Route path="/language/:value" element={<SeoLanding type="language" />} />
        
        {/* Catch-all for 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
```

## Alternative: Using Dynamic Route Handler

If you prefer dynamic routing, you can use a single route handler:

```jsx
// Match routes like /movies-in/Mumbai, /genre/Action, etc.
<Route path="/:type/:value" element={<SeoLanding />} />

// In SeoLanding.jsx, useParams() will capture both type and value
```

## Navigation Links to Add

Add these links to your navbar or menu:

```jsx
<Link to="/blogs">🎬 Blog</Link>
<Link to="/profile">👤 Profile</Link>
<Link to="/movies-in/Mumbai">Movies in Mumbai</Link>
<Link to="/genre/Action">Action Movies</Link>
<Link to="/format/IMAX">IMAX Movies</Link>
```

## Install Helmet for SEO (Optional but Recommended)

```bash
cd client
npm install react-helmet
```

Then import in `SeoLanding.jsx`:
```jsx
import { Helmet } from 'react-helmet';
```

It's already imported in the SeoLanding.jsx file we created.

## Testing Routes

After adding routes, test them:

```
http://localhost:5173/blogs
http://localhost:5173/blogs/my-blog-slug
http://localhost:5173/profile
http://localhost:5173/movies-in/Mumbai
http://localhost:5173/genre/Action
http://localhost:5173/format/IMAX
http://localhost:5173/language/Hindi
```

## Protected Route Example

If you need to protect the profile route:

```jsx
// components/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
}
```

Then use it:
```jsx
<Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
```

## SEO Meta Tags

The SeoLanding component uses Helmet to automatically set:
- `<title>` tag
- `<meta name="description">`
- `<meta name="keywords">`
- Open Graph tags for social sharing
- JSON-LD structured data for search engines

No additional setup needed!

## Blog Routes API

The blog routes automatically fetch from:
- `GET /api/blogs` - Pagination and filtering
- `GET /api/blogs/:slug` - Blog detail with auto-incremented view count
- `GET /api/blogs/search/categories` - Category list

## Profile Routes API

The profile component uses:
- `GET /api/bookings?status=confirmed` - Upcoming bookings
- `GET /api/bookings?status=past` - Past bookings
- `GET /api/bookings/:id/ticket/pdf` - PDF download endpoint (needs to be created if not already)

## Production Deployment

When deploying to production:

1. Update `package.json` dependencies (verify all imports are installed)
2. Test all routes on production server
3. Verify meta tags render correctly (check DevTools)
4. Test API endpoints on production API server
5. Update any hard-coded localhost URLs to production domains

## Troubleshooting

**Routes not found:**
- Ensure imports are correct (check file paths)
- Verify all new files are in `client/src/pages/`
- Check spelling of route paths

**Components not rendering:**
- Check browser console for errors
- Verify API endpoints are accessible
- Test with mock data if needed

**SEO tags not showing:**
- Ensure `react-helmet` is installed
- Check Helmet component syntax
- Test with `curl` to see page source

## Next Steps

1. Add blog creation form in admin panel
2. Add theatre admin interface for seat layout design
3. Implement blog comment system
4. Add user review/rating system
5. Set up sitemap.xml generation
6. Configure Google Search Console

Enjoy your new features! 🚀
