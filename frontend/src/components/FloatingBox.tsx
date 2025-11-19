import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface FloatingBoxProps {
    children: ReactNode;
    className?: string;
    isPinned?: boolean;
    onTogglePin?: () => void;
    title?: string;
}

export function FloatingBox({
    children,
    className = '',
    isPinned = false,
    onTogglePin,
    title
}: FloatingBoxProps) {
    return (
        <motion.div
            className={`floating-box ${isPinned ? 'pinned' : ''} ${className}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
        >
            {(title || onTogglePin) && (
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'var(--spacing-md)'
                }}>
                    {title && <h2>{title}</h2>}
                    {onTogglePin && (
                        <button
                            onClick={onTogglePin}
                            className="icon-only secondary"
                            title={isPinned ? 'Unpin' : 'Pin'}
                            aria-label={isPinned ? 'Unpin box' : 'Pin box'}
                        >
                            {isPinned ? '📌' : '📍'}
                        </button>
                    )}
                </div>
            )}
            {children}
        </motion.div>
    );
}
