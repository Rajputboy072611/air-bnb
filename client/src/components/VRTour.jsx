import { useEffect, useRef, useState } from 'react'

const cityVRScenes = {
  'Mumbai': [
    { title: 'Luxury Suite', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=2000&q=80' },
    { title: 'Sea View Balcony', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=2000&q=80' },
    { title: 'Swimming Pool', image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=2000&q=80' },
  ],
  'Goa': [
    { title: 'Beach Villa', image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=2000&q=80' },
    { title: 'Pool View', image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=2000&q=80' },
    { title: 'Ocean Sunset', image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=2000&q=80' },
  ],
  'Manali': [
    { title: 'Mountain View Room', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=2000&q=80' },
    { title: 'Snow Valley', image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=2000&q=80' },
    { title: 'Cozy Cottage', image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=2000&q=80' },
  ],
  'Jaipur': [
    { title: 'Royal Suite', image: 'https://images.unsplash.com/photo-1477587458883-47145ed6b25e?w=2000&q=80' },
    { title: 'Palace Garden', image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=2000&q=80' },
    { title: 'Heritage Room', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=2000&q=80' },
  ],
  'Udaipur': [
    { title: 'Lake View Suite', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=2000&q=80' },
    { title: 'Rooftop Terrace', image: 'https://images.unsplash.com/photo-1477587458883-47145ed6b25e?w=2000&q=80' },
    { title: 'Royal Bedroom', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=2000&q=80' },
  ],
  'Kerala': [
    { title: 'Houseboat Interior', image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=2000&q=80' },
    { title: 'Backwater View', image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=2000&q=80' },
    { title: 'Jungle Resort', image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=2000&q=80' },
  ],
  'default': [
    { title: 'Luxury Room', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=2000&q=80' },
    { title: 'Hotel Lobby', image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=2000&q=80' },
    { title: 'Swimming Pool', image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=2000&q=80' },
  ],
}

const getScenes = (city) => {
  const key = Object.keys(cityVRScenes).find(k => city?.includes(k))
  return key ? cityVRScenes[key] : cityVRScenes['default']
}

export default function VRTour({ hotel }) {
  const [isOpen, setIsOpen] = useState(false)
  const [currentScene, setCurrentScene] = useState(0)
  const [aframeLoaded, setAframeLoaded] = useState(false)
  const sceneRef = useRef(null)

  const scenes = getScenes(hotel?.city)

  useEffect(() => {
    if (isOpen && !aframeLoaded) {
      if (!window.AFRAME) {
        import('aframe').then(() => setAframeLoaded(true))
      } else {
        setAframeLoaded(true)
      }
    }
  }, [isOpen])

  const openVR = () => setIsOpen(true)
  const closeVR = () => {
    setIsOpen(false)
    setCurrentScene(0)
  }

  return (
    <>
      {/* VR Tour Button */}
      <button
        onClick={openVR}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.6rem',
          padding: '0.8rem 1.5rem',
          background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
          color: 'white',
          border: 'none',
          borderRadius: '12px',
          cursor: 'pointer',
          fontSize: '1rem',
          fontWeight: '700',
          boxShadow: '0 4px 15px rgba(124, 58, 237, 0.4)',
          transition: 'transform 0.2s',
          marginTop: '1rem',
          width: '100%',
          justifyContent: 'center',
        }}
        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
      >
        🥽 Virtual Reality Tour
      </button>

      {/* VR Modal */}
      {isOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.95)', zIndex: 99999,
          display: 'flex', flexDirection: 'column',
        }}>
          {/* Header */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '1rem 1.5rem', background: 'rgba(255,255,255,0.05)',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}>
            <div>
              <h2 style={{ color: 'white', margin: 0, fontSize: '1.2rem' }}>🥽 VR Tour — {hotel?.name}</h2>
              <p style={{ color: '#aaa', margin: 0, fontSize: '0.85rem' }}>
                {scenes[currentScene].title} · Drag to look around · Use VR headset for full experience
              </p>
            </div>
            <button onClick={closeVR} style={{
              background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white',
              padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontSize: '1rem',
            }}>✕ Close</button>
          </div>

          {/* VR Scene */}
          <div style={{ flex: 1, position: 'relative' }}>
            {aframeLoaded ? (
              <a-scene
                ref={sceneRef}
                embedded
                style={{ width: '100%', height: '100%' }}
                vr-mode-ui="enabled: true"
              >
                <a-sky
                  src={scenes[currentScene].image}
                  rotation="0 -130 0"
                ></a-sky>
                <a-entity position="0 1.6 0">
                  <a-camera look-controls wasd-controls></a-camera>
                </a-entity>
                <a-text
                  value={scenes[currentScene].title}
                  position="0 3 -4"
                  align="center"
                  color="white"
                  width="6"
                ></a-text>
              </a-scene>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'white', fontSize: '1.2rem' }}>
                Loading VR Experience... 🥽
              </div>
            )}
          </div>

          {/* Scene Selector */}
          <div style={{
            padding: '1rem 1.5rem', background: 'rgba(255,255,255,0.05)',
            borderTop: '1px solid rgba(255,255,255,0.1)',
            display: 'flex', gap: '0.8rem', justifyContent: 'center',
          }}>
            {scenes.map((scene, i) => (
              <button
                key={i}
                onClick={() => setCurrentScene(i)}
                style={{
                  padding: '0.6rem 1.2rem',
                  background: currentScene === i ? '#7c3aed' : 'rgba(255,255,255,0.1)',
                  border: currentScene === i ? '2px solid #a78bfa' : '1px solid rgba(255,255,255,0.2)',
                  color: 'white', borderRadius: '8px', cursor: 'pointer',
                  fontWeight: currentScene === i ? '700' : '400',
                  fontSize: '0.85rem', transition: 'all 0.2s',
                }}
              >
                {i + 1}. {scene.title}
              </button>
            ))}
          </div>

          {/* Mobile VR Hint */}
          <div style={{
            textAlign: 'center', padding: '0.5rem',
            background: 'rgba(124,58,237,0.2)',
            color: '#a78bfa', fontSize: '0.8rem',
          }}>
            📱 Mobile users: Click the VR goggles icon for Cardboard VR experience!
          </div>
        </div>
      )}
    </>
  )
}
