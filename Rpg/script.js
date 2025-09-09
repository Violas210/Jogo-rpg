// ===== Classes =====
class Personagem {
    constructor(nome, classe) {
        this.nome = nome;
        this.classe = classe;
        this.level = 1;
        this.xp = 0;
        this.pocoes = 3;
        this.status = null;

        switch(classe) {
            case "Guerreiro": this.hp=120; this.mp=30; this.ataque=15; this.defesa=10; break;
            case "Mago": this.hp=70; this.mp=100; this.ataque=20; this.defesa=5; break;
            case "Arqueiro": this.hp=90; this.mp=50; this.ataque=12; this.defesa=8; break;
            case "Ladino": this.hp=85; this.mp=40; this.ataque=14; this.defesa=6; break;
            case "Paladino": this.hp=110; this.mp=50; this.ataque=12; this.defesa=12; break;
            case "Bárbaro": this.hp=150; this.mp=20; this.ataque=18; this.defesa=5; break;
            case "Necromante": this.hp=60; this.mp=120; this.ataque=18; this.defesa=4; break;
            case "Xamã": this.hp=80; this.mp=80; this.ataque=15; this.defesa=7; break;
        }

        this.maxHp = this.hp;
        this.maxMp = this.mp;
    }
}

class Inimigo {
    constructor(nome, hp, ataque, xp, habilidades=[], status=null) {
        this.nome = nome;
        this.hp = hp;
        this.ataque = ataque;
        this.xp = xp;
        this.habilidades = habilidades; // ex: ["veneno","duplo"]
        this.status = status; // status especial
    }
}

// Lista de inimigos
const inimigos = [
    new Inimigo("Goblin",50,8,20),
    new Inimigo("Esqueleto",70,10,30),
    new Inimigo("Orc",100,15,50),
    new Inimigo("Troll",120,12,40, ["regen"]),
    new Inimigo("Lobo Selvagem",60,14,25, [], "agilidade"),
    new Inimigo("Aranha Gigante",80,10,30, ["veneno"]),
    new Inimigo("Mago Corrompido",90,15,40, ["debuff"]),
    new Inimigo("Zumbi",120,8,35, ["resistente"]),
    new Inimigo("Dragão",250,25,100, ["múltiplo","fogo"]),
    new Inimigo("Hidra",200,20,90, ["regen","duplo"]),
    new Inimigo("Demônio",300,30,150, ["múltiplo","fatal"]),
    new Inimigo("Elemental de Fogo",180,22,80, ["queimadura"])
];

let jogador;
let inimigo;

// ===== Funções de Jogo =====
function iniciarJogo() {
    const nome = document.getElementById("nome").value;
    const classe = document.getElementById("classe").value;
    jogador = new Personagem(nome, classe);
    inimigo = inimigos[Math.floor(Math.random()*inimigos.length)];

    document.getElementById("menu-inicial").style.display = "none";
    document.getElementById("jogo").style.display = "block";
    atualizarStatus();
    mostrarMensagem(`⚔️ Um ${inimigo.nome} apareceu!`);
}

function atualizarStatus() {
    document.getElementById("status-jogador").innerText = 
        `${jogador.nome} (Lv ${jogador.level}) - HP: ${jogador.hp}/${jogador.maxHp} MP: ${jogador.mp}/${jogador.maxMp} Poções: ${jogador.pocoes}`;
    document.getElementById("status-inimigo").innerText =
        `${inimigo.nome} - HP: ${inimigo.hp}`;
}

function mostrarMensagem(msg) {
    const div = document.getElementById("mensagens");
    div.innerHTML += `<p>${msg}</p>`;
    div.scrollTop = div.scrollHeight;
}

function ataque() {
    if (jogador.status==="congelado") {
        mostrarMensagem(`${jogador.nome} está congelado e perde o turno!`);
        jogador.status = null;
        turnoInimigo();
        return;
    }
    let dano = jogador.ataque + Math.floor(Math.random()*5);
    if (Math.random()<0.1) dano *= 2; // crítico
    inimigo.hp -= dano;
    mostrarMensagem(`${jogador.nome} ataca ${inimigo.nome} e causa ${dano} de dano!`);
    turnoInimigo();
}

function habilidade() {
    if (jogador.mp<=0) {
        mostrarMensagem("MP insuficiente!");
        return;
    }
    let dano = jogador.ataque*2;
    jogador.mp -= 20;
    inimigo.hp -= dano;
    mostrarMensagem(`${jogador.nome} usa habilidade e causa ${dano} de dano!`);
    turnoInimigo();
}

function usarPocao() {
    if (jogador.pocoes<=0) {
        mostrarMensagem("Sem poções restantes!");
        return;
    }
    jogador.hp += 50;
    if (jogador.hp>jogador.maxHp) jogador.hp = jogador.maxHp;
    jogador.pocoes--;
    mostrarMensagem(`${jogador.nome} usa poção e recupera 50 HP!`);
    turnoInimigo();
}

// Turno inimigo
function turnoInimigo() {
    if (inimigo.hp<=0) {
        mostrarMensagem(`✅ ${jogador.nome} derrotou ${inimigo.nome}! Ganha ${inimigo.xp} XP!`);
        jogador.xp += inimigo.xp;
        levelUp();
        inimigo = inimigos[Math.floor(Math.random()*inimigos.length)];
        mostrarMensagem(`⚔️ Um ${inimigo.nome} apareceu!`);
        atualizarStatus();
        return;
    }

    let dano = inimigo.ataque + Math.floor(Math.random()*5);
    if (inimigo.habilidades.includes("múltiplo")) {
        dano *= 1.5;
        mostrarMensagem(`${inimigo.nome} ataca múltiplas vezes!`);
    }
    if (inimigo.habilidades.includes("veneno") && Math.random()<0.3) {
        jogador.status="envenenado";
        mostrarMensagem(`${jogador.nome} foi envenenado!`);
    }

    jogador.hp -= dano;
    mostrarMensagem(`${inimigo.nome} ataca ${jogador.nome} e causa ${dano} de dano!`);

    if (jogador.status==="envenenado") {
        jogador.hp -= 10;
        mostrarMensagem(`${jogador.nome} sofre 10 de dano por veneno!`);
    }
    if (jogador.hp<=0) {
        mostrarMensagem(`💀 ${jogador.nome} foi derrotado... Fim de jogo!`);
        document.getElementById("acoes").style.display = "none";
    }
    atualizarStatus();
}

function levelUp() {
    while (jogador.xp>=jogador.level*50) {
        jogador.level++;
        jogador.maxHp += 20;
        jogador.hp = jogador.maxHp;
        jogador.maxMp += 10;
        jogador.mp = jogador.maxMp;
        jogador.ataque += 5;
        jogador.defesa += 2;
        jogador.pocoes++;
        mostrarMensagem(`🎉 ${jogador.nome} subiu para o Level ${jogador.level}! Poção recebida!`);
    }
}
