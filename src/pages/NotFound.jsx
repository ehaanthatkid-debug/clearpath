import { Link } from 'react-router-dom'
import { IconArrowLeft } from '../components/Icons.jsx'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-28 text-center">
      <p className="text-5xl font-semibold tracking-tight text-zinc-700">404</p>
      <p className="mt-3 text-sm font-medium text-zinc-300">This page doesn’t exist</p>
      <p className="mt-1 text-xs text-zinc-500">The decision or page you’re looking for isn’t here.</p>
      <Link to="/" className="btn-ghost mt-5">
        <IconArrowLeft size={16} /> Back to dashboard
      </Link>
    </div>
  )
}
