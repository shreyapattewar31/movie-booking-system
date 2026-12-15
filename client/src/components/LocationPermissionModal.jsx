import { useState } from 'react';

export default function LocationPermissionModal({ onAllow, onDeny, loading = false }) {
  const [step, setStep] = useState('permission'); // 'permission' | 'selecting'

  if (step === 'selecting') {
    return (
      <div className="modal-overlay" onClick={onDeny}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <h3>Select Your Location</h3>
          
          <div className="location-options">
            <button 
              type="button"
              onClick={onAllow}
              disabled={loading}
              className="btn location-opt"
              title="Use GPS to find theatres near you"
            >
              📍 Use Current Location
            </button>
            
            <button 
              type="button"
              onClick={() => setStep('permission')}
              disabled={loading}
              className="btn btn-outline location-opt"
            >
              🏙️ Manual City Entry
            </button>
          </div>

          <button 
            type="button"
            onClick={onDeny}
            disabled={loading}
            className="btn btn-outline btn-sm"
            style={{ width: '100%', marginTop: '12px' }}
          >
            Skip
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onDeny}>
      <div className="modal-content location-permission" onClick={(e) => e.stopPropagation()}>
        <div className="permission-icon">📍</div>
        
        <h2>Enable Location Access</h2>
        
        <p className="permission-message">
          <strong>CineBook</strong> wants to access your location to show nearby theatres and help you find the perfect cinema experience.
        </p>

        <div className="permission-benefits">
          <div className="benefit">
            <span className="benefit-icon">🎬</span>
            <span>Find theatres near you</span>
          </div>
          <div className="benefit">
            <span className="benefit-icon">⏱️</span>
            <span>Faster show times</span>
          </div>
          <div className="benefit">
            <span className="benefit-icon">🗺️</span>
            <span>Better recommendations</span>
          </div>
        </div>

        <div className="permission-actions">
          <button
            type="button"
            onClick={() => setStep('selecting')}
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? '⏳ Detecting...' : '✓ Allow'}
          </button>
          
          <button
            type="button"
            onClick={onDeny}
            disabled={loading}
            className="btn btn-outline"
          >
            ✕ Deny
          </button>
        </div>

        <p className="permission-info">
          You can change this in settings anytime.
        </p>
      </div>
    </div>
  );
}

<style>{`
  .location-permission {
    max-width: 400px;
  }

  .permission-icon {
    font-size: 48px;
    text-align: center;
    margin-bottom: 16px;
  }

  .permission-message {
    color: #666;
    text-align: center;
    margin: 16px 0;
    line-height: 1.6;
  }

  .permission-benefits {
    background: #f5f5f5;
    border-radius: 8px;
    padding: 16px;
    margin: 20px 0;
  }

  .benefit {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 0;
  }

  .benefit-icon {
    font-size: 20px;
    min-width: 24px;
  }

  .benefit {
    color: #333;
    font-size: 14px;
  }

  .permission-actions {
    display: flex;
    gap: 10px;
    margin: 20px 0;
  }

  .permission-actions button {
    flex: 1;
  }

  .permission-info {
    text-align: center;
    color: #999;
    font-size: 12px;
    margin-top: 16px;
  }

  .location-options {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 20px 0;
  }

  .location-opt {
    padding: 12px;
    text-align: left;
  }
`}</style>
