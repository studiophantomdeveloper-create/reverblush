import React, { useState, useEffect, useRef } from 'react';
import * as Tone from 'tone';
import { Mic, MicOff, VolumeX, Volume2, Home } from 'lucide-react';
import './index.css';

const Knob = ({ value, min, max, step, onChange, label }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [startY, setStartY] = useState(0);
  const [startValue, setStartValue] = useState(value);

  const handlePointerDown = (e) => {
    setIsDragging(true);
    setStartY(e.clientY);
    setStartValue(value);
  };

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!isDragging) return;
      const deltaY = startY - e.clientY;
      const range = max - min;
      // 150px drag = full range
      const deltaVal = (deltaY / 150) * range; 
      let newVal = startValue + deltaVal;
      newVal = Math.max(min, Math.min(max, newVal));
      
      if (step) {
        newVal = Math.round(newVal / step) * step;
      }
      onChange(newVal);
    };
    
    const handlePointerUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    }
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, startY, startValue, min, max, step, onChange]);

  // Calculate rotation angle between -135deg and +135deg
  const rotation = ((value - min) / (max - min)) * 270 - 135;

  return (
    <div className="knob-container">
      <div 
        className="knob-wrapper" 
        onPointerDown={handlePointerDown}
        style={{ touchAction: 'none' }}
      >
        <div className="knob-dial">
          <div 
            className="knob-indicator" 
            style={{ transform: `rotate(${rotation}deg)` }}
          />
        </div>
      </div>
      <div className="knob-label">{label}</div>
      <div className="knob-value">{value.toFixed(2)}</div>
    </div>
  );
};

function App() {
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState('');
  
  // Modulo activo
  const [activeEffect, setActiveEffect] = useState('reverb');

  // Reverb state
  const [revSize, setRevSize] = useState(0);
  const [revDamp, setRevDamp] = useState(0);
  const [revMix, setRevMix] = useState(0);

  // Delay state
  const [dlyTime, setDlyTime] = useState(0);
  const [dlyFeedback, setDlyFeedback] = useState(0);
  const [dlyMix, setDlyMix] = useState(0);

  // Chorus state
  const [choRate, setChoRate] = useState(1);
  const [choDepth, setChoDepth] = useState(0);
  const [choMix, setChoMix] = useState(0);

  // Master Level
  const [level, setLevel] = useState(1);

  // Safety mute state
  const [isMuted, setIsMuted] = useState(false);

  // Refs for Tone.js nodes
  const micRef = useRef(null);
  
  const reverbRef = useRef(null);
  const delayRef = useRef(null);
  const chorusRef = useRef(null);
  
  const revGainRef = useRef(null);
  const dlyGainRef = useRef(null);
  const choGainRef = useRef(null);
  const masterGainRef = useRef(null);

  // Update Tone.js nodes when state changes
  useEffect(() => {
    // Reverb Updates
    if (reverbRef.current) {
      reverbRef.current.roomSize.value = revSize;
      const dampFreq = 200 + (revDamp / 0.5) * 9800;
      reverbRef.current.dampening = dampFreq;
      reverbRef.current.wet.value = revMix;
    }
    
    // Delay Updates
    if (delayRef.current) {
      delayRef.current.delayTime.value = dlyTime;
      delayRef.current.feedback.value = dlyFeedback;
      delayRef.current.wet.value = dlyMix;
    }
    
    // Chorus Updates
    if (chorusRef.current) {
      chorusRef.current.frequency.value = choRate;
      chorusRef.current.depth = choDepth;
      chorusRef.current.wet.value = choMix;
    }

    // Effect Switcher (Crossfade suavizado)
    if (revGainRef.current) revGainRef.current.gain.rampTo(activeEffect === 'reverb' ? 1 : 0, 0.1);
    if (dlyGainRef.current) dlyGainRef.current.gain.rampTo(activeEffect === 'delay' ? 1 : 0, 0.1);
    if (choGainRef.current) choGainRef.current.gain.rampTo(activeEffect === 'chorus' ? 1 : 0, 0.1);

    // Master Level Update
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = isMuted ? 0 : level;
    }
  }, [
    revSize, revDamp, revMix, 
    dlyTime, dlyFeedback, dlyMix, 
    choRate, choDepth, choMix, 
    level, isMuted, activeEffect
  ]);

  const toggleMic = async () => {
    if (isActive) {
      if (micRef.current) micRef.current.close();
      setIsActive(false);
      return;
    }

    try {
      await Tone.start(); 
      
      const mic = new Tone.UserMedia();
      
      const reverb = new Tone.Freeverb();
      const delay = new Tone.FeedbackDelay();
      const chorus = new Tone.Chorus().start();
      
      const revGain = new Tone.Gain(activeEffect === 'reverb' ? 1 : 0);
      const dlyGain = new Tone.Gain(activeEffect === 'delay' ? 1 : 0);
      const choGain = new Tone.Gain(activeEffect === 'chorus' ? 1 : 0);
      const masterGain = new Tone.Gain(isMuted ? 0 : level);

      // Conectar el microfono a todos los efectos en paralelo
      mic.connect(reverb);
      mic.connect(delay);
      mic.connect(chorus);

      // Conectar cada efecto a su propio control de volumen (para el Switch)
      reverb.connect(revGain);
      delay.connect(dlyGain);
      chorus.connect(choGain);

      // Mezclar los tres canales en el canal maestro
      revGain.connect(masterGain);
      dlyGain.connect(masterGain);
      choGain.connect(masterGain);

      // Enviar al destino final (altavoces)
      masterGain.toDestination();

      await mic.open();
      
      micRef.current = mic;
      
      reverbRef.current = reverb;
      delayRef.current = delay;
      chorusRef.current = chorus;
      
      revGainRef.current = revGain;
      dlyGainRef.current = dlyGain;
      choGainRef.current = choGain;
      masterGainRef.current = masterGain;
      
      setIsActive(true);
      setError('');
    } catch (err) {
      console.error(err);
      setError('Error al acceder al micrófono. Verifica los permisos.');
    }
  };

  return (
    <div className="app-container">
      <div className="reverb-device">
        <div className="device-header">
          <div className="device-title">LUSH</div>
          <div className="device-subtitle">Space & Reverb Processor</div>
          <div className="headphone-warning" style={{ color: '#ff6b6b', fontSize: '0.85rem', marginTop: '10px' }}>
            ⚠️ Recommended to use headphones to prevent feedback.
          </div>
        </div>

        <div className="effect-tabs">
          <button 
            className={`tab-btn ${activeEffect === 'reverb' ? 'active' : ''}`} 
            onClick={() => setActiveEffect('reverb')}
          >
            Reverb
          </button>
          <button 
            className={`tab-btn ${activeEffect === 'delay' ? 'active' : ''}`} 
            onClick={() => setActiveEffect('delay')}
          >
            Delay
          </button>
          <button 
            className={`tab-btn ${activeEffect === 'chorus' ? 'active' : ''}`} 
            onClick={() => setActiveEffect('chorus')}
          >
            Chorus
          </button>
        </div>

        {activeEffect === 'reverb' && (
          <div className="controls-grid">
            <Knob label="Tamaño" value={revSize} min={0} max={0.9} step={0.01} onChange={setRevSize} />
            <Knob label="F. Amortig" value={revDamp} min={0} max={0.5} step={0.01} onChange={setRevDamp} />
            <Knob label="Mezcla" value={revMix} min={0} max={1} step={0.01} onChange={setRevMix} />
            <Knob label="Nivel Maestro" value={level} min={0} max={1} step={0.01} onChange={setLevel} />
          </div>
        )}

        {activeEffect === 'delay' && (
          <div className="controls-grid">
            <Knob label="T. Retraso" value={dlyTime} min={0} max={2} step={0.01} onChange={setDlyTime} />
            <Knob label="Realiment." value={dlyFeedback} min={0} max={1} step={0.01} onChange={setDlyFeedback} />
            <Knob label="Mezcla" value={dlyMix} min={0} max={1} step={0.01} onChange={setDlyMix} />
            <Knob label="Nivel Maestro" value={level} min={0} max={1} step={0.01} onChange={setLevel} />
          </div>
        )}

        {activeEffect === 'chorus' && (
          <div className="controls-grid">
            <Knob label="Voces" value={choRate} min={1} max={20} step={1} onChange={setChoRate} />
            <Knob label="Profundidad" value={choDepth} min={0} max={1} step={0.01} onChange={setChoDepth} />
            <Knob label="Mezcla" value={choMix} min={0} max={1} step={0.01} onChange={setChoMix} />
            <Knob label="Nivel Maestro" value={level} min={0} max={1} step={0.01} onChange={setLevel} />
          </div>
        )}

        <div className="status-section">
          <button className={`start-btn ${isActive ? 'active' : ''}`} onClick={toggleMic}>
            {isActive ? (
              <>
                <Mic className="icon" size={20} />
                <div className="audio-bars">
                  <div className="bar"></div>
                  <div className="bar"></div>
                  <div className="bar"></div>
                </div>
                Detener
              </>
            ) : (
              <>
                <MicOff className="icon" size={20} />
                Iniciar Micrófono
              </>
            )}
          </button>
          
          <button 
            className={`mute-btn ${isMuted ? 'muted' : ''}`} 
            onClick={() => setIsMuted(!isMuted)}
            title={isMuted ? 'Quitar silencio' : 'Silenciar'}
          >
            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        </div>
        
        {error && <div className="error-msg">{error}</div>}
      </div>


      <footer className="app-footer">
        <a href="https://phantomstudio-five.vercel.app/" className="home-btn" title="Volver a Inicio">
          <Home size={24} />
        </a>
        <div className="copyright">
          @ Grull Picture Web - Derechos Reservados - Juan Sanz
        </div>
      </footer>
    </div>
  );
}

export default App;
