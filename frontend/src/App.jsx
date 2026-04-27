// frontend/src/App.jsx
import { useState, useEffect } from 'react';
import './App.css'; // Додайте базові стилі за бажанням

function App() {
    const [gameState, setGameState] = useState(null);

    const fetchState = async () => {
        const res = await fetch('http://localhost:3001/api/state');
        const data = await res.json();
        setGameState(data);
    };

    useEffect(() => {
        fetchState();
        // Автоматичний "тік" часу кожні 2 секунди, якщо горщик існує
        const interval = setInterval(() => {
            fetch('http://localhost:3001/api/tick', { method: 'POST' })
                .then(res => res.json())
                .then(data => setGameState(data));
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    const performAction = async (actor, action) => {
        const res = await fetch('http://localhost:3001/api/action', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ actor, action })
        });
        const data = await res.json();
        setGameState(data);
    };

    const resetGame = async () => {
        const res = await fetch('http://localhost:3001/api/reset', { method: 'POST' });
        const data = await res.json();
        setGameState(data);
    };

    if (!gameState) return <div>Завантаження казки...</div>;

    const { girl, mother, pot, history } = gameState;

    return (
        <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '800px', margin: '0 auto' }}>
            <h1>Казка: Горщик Каші</h1>
            
            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                {/* Панель Дівчинки */}
                <div style={{ border: '1px solid #ccc', padding: '15px', flex: 1 }}>
                    <h3>Дівчинка</h3>
                    <p>Стан: {girl.isHungry ? 'Голодна' : 'Сита'}</p>
                    {!pot && (
                        <button onClick={() => performAction('Girl', 'treatOldWoman')}>
                            Пригостити Стареньку (Отримати горщик)
                        </button>
                    )}
                    {pot && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            <button onClick={() => performAction('Girl', 'sayCook')}>Сказати: "Горщик, вари!"</button>
                            <button onClick={() => performAction('Girl', 'sayStop')}>Сказати: "Горщик, не вари!"</button>
                            <button onClick={() => performAction('Girl', 'eat')}>Їсти кашу</button>
                        </div>
                    )}
                </div>

                {/* Панель Матері */}
                <div style={{ border: '1px solid #ccc', padding: '15px', flex: 1 }}>
                    <h3>Мати</h3>
                    <p>Стан: {mother.isHungry ? 'Голодна' : 'Сита'}</p>
                    {pot && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            <button onClick={() => performAction('Mother', 'sayCook')}>Сказати: "Горщик, вари!"</button>
                            <button onClick={() => performAction('Mother', 'sayStop')} style={{ backgroundColor: '#ffcccc' }}>
                                Сказати команду зупинки (Забула)
                            </button>
                            <button onClick={() => performAction('Mother', 'eat')}>Їсти кашу</button>
                        </div>
                    )}
                </div>
            </div>

            {/* Статус Горщика (State Diagram) */}
            {pot && (
                <div style={{ backgroundColor: '#f0f8ff', padding: '15px', marginBottom: '20px', borderRadius: '8px' }}>
                    <h2>Магічний Горщик</h2>
                    <p><strong>Статус:</strong> {pot.status} (Is Cooking: {pot.isCooking ? 'Yes' : 'No'})</p>
                    <p><strong>Об'єм каші:</strong> {pot.porridge.volume} літрів</p>
                    <p><strong>Де зараз каша:</strong> <span style={{ color: pot.porridge.location === 'Вулиця' ? 'red' : 'black', fontWeight: 'bold' }}>{pot.porridge.location}</span></p>
                </div>
            )}

            <button onClick={resetGame} style={{ marginBottom: '20px', backgroundColor: '#333', color: '#fff' }}>Почати спочатку</button>

            {/* Лог подій (Sequence Diagram візуалізація) */}
            <div style={{ border: '1px solid #333', padding: '10px', height: '200px', overflowY: 'scroll', backgroundColor: '#fafafa' }}>
                <h4>Історія подій (Лог):</h4>
                {history.map((event, index) => (
                    <div key={index} style={{ borderBottom: '1px solid #eee', padding: '4px 0' }}>{event}</div>
                )).reverse()}
            </div>
        </div>
    );
}

export default App;