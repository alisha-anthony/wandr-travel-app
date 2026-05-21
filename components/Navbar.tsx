'use client'

interface NavbarProps {
  currentPage: 'home' | 'match' | 'memories' | 'chats'
  onPageChange: (page: 'home' | 'match' | 'memories' | 'chats') => void
  userName?: string
  onLogout?: () => void
}

export function Navbar({ currentPage, onPageChange, userName, onLogout }: NavbarProps) {
  return (
    <nav className="sticky top-0 z-40" style={{ backgroundColor: '#FFFFFF', boxShadow: '0 8px 32px rgba(255, 107, 157, 0.15)', borderRadius: '0 0 32px 32px' }}>
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h1 className="text-4xl font-black" style={{
            background: 'linear-gradient(135deg, #FF6B9D 0%, #FFB5C8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontStyle: 'italic'
          }}>WANDR</h1>
          
          {userName && (
            <div className="flex items-center gap-3">
              <span className="hidden sm:inline font-bold text-sm" style={{ color: '#8B7B8B' }}>
                Hi, <span style={{ color: '#FF6B9D' }}>{userName}</span> ✨
              </span>
              <button
                onClick={onLogout}
                className="font-bold px-5 py-2 text-xs transition-all hover:scale-105"
                style={{ backgroundColor: '#FFE4EE', color: '#FF6B9D', borderRadius: '50px', boxShadow: '0 4px 16px rgba(255, 107, 157, 0.2)' }}
              >
                🚪 Log Out
              </button>
            </div>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto">
          {(['home', 'match', 'memories', 'chats'] as const).map((page) => {
            const isActive = currentPage === page;

            return (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className="px-6 py-2 font-bold transition-all"
                style={{
                  borderRadius: '50px',
                  backgroundColor: isActive ? '#FFB5C8' : 'transparent',
                  color: isActive ? '#FFFFFF' : '#2D2D2D',
                  boxShadow: isActive ? '0 4px 16px rgba(255, 107, 157, 0.3)' : 'none',
                }}
              >
                {page === 'home' && 'Plan Trip'}
                {page === 'match' && 'Find Travelers'}
                {page === 'memories' && 'Memories'}
                {page === 'chats' && 'Chats'}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  )
}

