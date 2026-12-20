import MediaModal from './MediaModal.jsx'

export default function TeamMemberModal({ member, onClose }) {
  return (
    <MediaModal
      src={member.photo_url}
      alt={member.name}
      label={member.name}
      fallback={member.name.split(' ').map(n => n[0]).join('')}
      onClose={onClose}
    >
        <div className="flex flex-col gap-6 px-6 py-8 lg:px-8 lg:py-10">
          <div className="lg:pr-10">
            <h2 className="font-serif text-3xl md:text-4xl text-secondary leading-tight">{member.name}</h2>
            <p className="font-display text-[11px] tracking-[0.3em] text-accentText uppercase mt-3 leading-relaxed">
              {member.role}
            </p>
            {member.degree && (
              <p className="font-sans text-xs text-muted mt-2 tracking-wide">
                {member.degree}
              </p>
            )}
          </div>

          {member.fav_philosophy && (
            <div className="border-t border-white/10 pt-6">
              <p className="font-sans text-[10px] tracking-[0.3em] text-muted uppercase mb-2">
                Favourite Philosopher
              </p>
              <p className="font-serif text-lg text-secondary">
                {member.fav_philosophy}
              </p>
            </div>
          )}

          {member.why_exec && (
            <div className="border-t border-white/10 pt-6">
              <p className="font-sans text-[10px] tracking-[0.3em] text-muted uppercase mb-3">
                Why I Joined Exec
              </p>
              <p className="font-serif text-base text-secondary/80 leading-relaxed italic">
                "{member.why_exec}"
              </p>
            </div>
          )}
        </div>
    </MediaModal>
  )
}
