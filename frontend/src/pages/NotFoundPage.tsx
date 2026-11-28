import { Link } from 'react-router-dom';
import SEOHead from '../components/SEOHead';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <SEOHead
        title="Page Not Found (404) | MID Technology Private Limited"
        description="The requested page does not exist or has been moved."
        noindex={true}
        nofollow={false}
      />
      <div className="text-center">
        <h1 className="text-6xl font-extrabold text-mid-blue mb-4">404</h1>
        <h2 className="text-2xl font-bold text-mid-navy mb-4">Page Not Found</h2>
        <p className="text-slate-500 max-w-md mx-auto mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link to="/" className="btn-primary">
          Go Home
        </Link>
      </div>
    </div>
  );
}
