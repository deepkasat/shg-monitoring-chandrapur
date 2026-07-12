const Skeleton = ({ width = '100%', height = '16px', borderRadius = '6px', style = {} }) => (
  <div style={{
    width,
    height,
    borderRadius,
    background: 'linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite',
    ...style,
  }} />
);

export const SkeletonCard = () => (
  <div style={{
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
  }}>
    <Skeleton width="48px" height="48px" borderRadius="10px" />
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <Skeleton width="60%" height="12px" />
      <Skeleton width="40%" height="22px" />
      <Skeleton width="50%" height="11px" />
    </div>
  </div>
);

export const SkeletonChart = () => (
  <div style={{
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  }}>
    <Skeleton width="40%" height="15px" style={{ marginBottom: '8px' }} />
    <Skeleton width="60%" height="12px" style={{ marginBottom: '20px' }} />
    <Skeleton width="100%" height="240px" borderRadius="8px" />
  </div>
);

export const SkeletonTable = () => (
  <div style={{
    background: 'white',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  }}>
    <Skeleton width="30%" height="15px" style={{ marginBottom: '16px' }} />
    {[...Array(5)].map((_, i) => (
      <div key={i} style={{
        display: 'flex',
        gap: '12px',
        padding: '12px 0',
        borderBottom: '1px solid #f1f5f9',
      }}>
        <Skeleton width="20%" height="13px" />
        <Skeleton width="25%" height="13px" />
        <Skeleton width="15%" height="13px" />
        <Skeleton width="20%" height="13px" />
        <Skeleton width="15%" height="13px" />
      </div>
    ))}
  </div>
);

export const SkeletonRow = ({ cols = 4 }) => (
  <div style={{ display: 'flex', gap: '12px', padding: '12px 16px', borderBottom: '1px solid #f1f5f9' }}>
    {[...Array(cols)].map((_, i) => (
      <Skeleton key={i} width={`${Math.floor(100 / cols)}%`} height="13px" />
    ))}
  </div>
);

// Adding shimmer animation to index.css
export const addShimmerStyle = () => {
  if (!document.getElementById('shimmer-style')) {
    const style = document.createElement('style');
    style.id = 'shimmer-style';
    style.textContent = `
      @keyframes shimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `;
    document.head.appendChild(style);
  }
};

export default Skeleton;