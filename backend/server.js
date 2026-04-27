// backend/server.js
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// --- КЛАСИ (згідно з Class Diagram) ---

class Location {
    static POT = 'Горщик';
    static HOUSE = 'Будинок';
    static STREET = 'Вулиця';
}

class Porridge {
    constructor() {
        this.volume = 0;
        this.location = Location.POT;
    }
    expand() {
        this.volume += 10;
        // Зміна локації згідно зі State Diagram (Overflowing)
        if (this.volume > 50) {
            this.location = Location.STREET;
        } else if (this.volume > 20) {
            this.location = Location.HOUSE;
        } else {
            this.location = Location.POT;
        }
    }
}

class MagicPot {
    constructor() {
        this.isCooking = false;
        this.porridge = new Porridge();
        this.status = 'IDLE'; // З ER Diagram: IDLE, COOKING, OVERFLOW
    }
    
    handleCommand(command) {
        if (command === "Горщик, вари!") {
            this.start();
        } else if (command === "Горщик, не вари!") {
            this.stop();
        }
        // Згідно з нотаткою: ігнорує порожні рядки
    }

    start() {
        this.isCooking = true;
        this.status = 'COOKING';
    }

    stop() {
        this.isCooking = false;
        this.status = 'IDLE';
    }

    tick() {
        if (this.isCooking) {
            this.porridge.expand();
            if (this.porridge.location !== Location.POT) {
                this.status = 'OVERFLOW';
            }
        }
    }
}

class Character {
    constructor(name, role) {
        this.name = name;
        this.role = role;
        this.isHungry = true;
    }
    eat(pot) {
        if (pot && pot.porridge.volume > 0) {
            this.isHungry = false;
            pot.porridge.volume -= 5; // Трохи з'їли
        }
    }
}

class Girl extends Character {
    constructor() {
        super("Дівчинка", "Girl");
        this.knowsStopCommand = true;
        this.hasPot = false;
    }
    sayCook() { return "Горщик, вари!"; }
    sayStop() { return "Горщик, не вари!"; }
    treatOldWoman(oldWoman) {
        const pot = oldWoman.givePot();
        this.hasPot = true;
        return pot;
    }
}

class Mother extends Character {
    constructor() {
        super("Мати", "Mother");
        this.knowsStopCommand = false;
    }
    sayCook() { return "Горщик, вари!"; }
    // Згідно з нотаткою: повертає порожній рядок, бо не знає команди
    sayStop() { return ""; } 
}

class OldWoman extends Character {
    constructor() {
        super("Старенька", "OldWoman");
    }
    givePot() {
        return new MagicPot();
    }
}

// --- СТАН СИСТЕМИ (Імітація БД) ---
let game = {
    girl: new Girl(),
    mother: new Mother(),
    oldWoman: new OldWoman(),
    pot: null,
    history: ["Початок казки. Дівчинка та Мати дуже голодні."]
};

// --- API ROUTES ---

app.get('/api/state', (req, res) => {
    res.json(game);
});

app.post('/api/action', (req, res) => {
    const { action, actor } = req.body;

    if (action === 'treatOldWoman' && actor === 'Girl') {
        game.pot = game.girl.treatOldWoman(game.oldWoman);
        game.history.push("Дівчинка пригостила Стареньку і отримала Чарівний Горщик.");
    } 
    else if (action === 'sayCook' && game.pot) {
        const command = actor === 'Girl' ? game.girl.sayCook() : game.mother.sayCook();
        game.history.push(`${actor === 'Girl' ? 'Дівчинка' : 'Мати'} каже: "${command}"`);
        game.pot.handleCommand(command);
    } 
    else if (action === 'sayStop' && game.pot) {
        const command = actor === 'Girl' ? game.girl.sayStop() : game.mother.sayStop();
        game.history.push(`${actor === 'Girl' ? 'Дівчинка' : 'Мати'} намагається зупинити: "${command}"`);
        game.pot.handleCommand(command);
    }
    else if (action === 'eat') {
        if (actor === 'Girl') game.girl.eat(game.pot);
        if (actor === 'Mother') game.mother.eat(game.pot);
        game.history.push(`${actor === 'Girl' ? 'Дівчинка' : 'Мати'} поїла каші.`);
    }

    res.json(game);
});

// Імітація часу (розширення каші)
app.post('/api/tick', (req, res) => {
    if (game.pot && game.pot.isCooking) {
        game.pot.tick();
        game.history.push(`Горщик варить... Об'єм каші: ${game.pot.porridge.volume}. Локація: ${game.pot.porridge.location}`);
    }
    res.json(game);
});

app.post('/api/reset', (req, res) => {
    game = {
        girl: new Girl(),
        mother: new Mother(),
        oldWoman: new OldWoman(),
        pot: null,
        history: ["Казку почато спочатку."]
    };
    res.json(game);
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Backend запущено на http://localhost:${PORT}`);
});