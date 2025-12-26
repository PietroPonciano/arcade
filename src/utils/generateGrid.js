import { Dimensions } from 'react-native';

// Cores vibrantes que contrastam bem com fundo escuro (#121214)
const BASE_COLORS = [
    '#FF3B30', // Red
    '#FF9500', // Orange
    '#FFCC00', // Yellow
    '#4CD964', // Green
    '#5AC8FA', // Light Blue
    '#007AFF', // Blue
    '#5856D6', // Purple
    '#FF2D55', // Pink
];

// Configuração de Formas
// canRotate: Define se a forma muda visualmente ao girar (ex: Triângulo sim, Círculo não)
const SHAPE_CONFIG = [
    { char: '●', canRotate: false }, 
    { char: '■', canRotate: false }, 
    { char: '▲', canRotate: true }, 
    { char: '◆', canRotate: false }, 
    { char: '★', canRotate: true }, 
    { char: '▼', canRotate: true }, 
    { char: '⬟', canRotate: true },
    { char: '✚', canRotate: false },
    { char: '◀', canRotate: true }
];

/**
 * Calcula uma cor sutilmente diferente.
 * Garante uma diferença mínima (MIN_DELTA) para que não seja impossível.
 */
const getSubtleColor = (baseColor, level) => {
    const hexToRgb = (hex) => ({
        r: parseInt(hex.slice(1, 3), 16),
        g: parseInt(hex.slice(3, 5), 16),
        b: parseInt(hex.slice(5, 7), 16),
    });
    
    const rgbToHex = (r, g, b) =>
        `#${[r, g, b].map(x => Math.round(x).toString(16).padStart(2, '0')).join('')}`;

    const rgb = hexToRgb(baseColor);
    
    // MATEMÁTICA DE DIFICULDADE:
    // Nível 1: Diferença de 100 (Muito óbvio)
    // Nível 50+: Diferença de 15 (Limite da percepção humana treinado)
    const MIN_DELTA = 15;
    const MAX_DELTA = 100;
    
    // A dificuldade aumenta (delta diminui) conforme o nível sobe
    let delta = Math.max(MIN_DELTA, MAX_DELTA - (level * 1.8));
    
    // Escolhe um canal (R, G ou B) para alterar
    const channel = ['r', 'g', 'b'][Math.floor(Math.random() * 3)];
    
    let newVal = rgb[channel];
    
    // Tenta somar. Se estourar 255, subtrai.
    if (newVal + delta <= 255) {
        newVal += delta;
    } else {
        newVal -= delta;
    }
    
    let newRgb = { ...rgb, [channel]: newVal };
    return rgbToHex(newRgb.r, newRgb.g, newRgb.b);
};

/**
 * Define o tamanho do grid.
 * Limitamos a 7x7 para garantir que o dedo do usuário consiga clicar no celular.
 */
export const getGridSize = (level) => {
    if (level <= 2) return 3;   // 3x3 (Nível 1-2)
    if (level <= 5) return 4;   // 4x4 (Nível 3-5)
    if (level <= 10) return 5;  // 5x5 (Nível 6-10)
    if (level <= 20) return 6;  // 6x6 (Nível 11-20)
    return 7;                   // 7x7 (Nível 21+)
};

export const generateGrid = (level) => {
    const { width } = Dimensions.get('window');
    const gridSize = getGridSize(level);
    const totalItems = gridSize * gridSize;
    const anomalyIndex = Math.floor(Math.random() * totalItems);
    
    // --- Configuração Base ---
    const baseColor = BASE_COLORS[Math.floor(Math.random() * BASE_COLORS.length)];
    const baseShapeObj = SHAPE_CONFIG[Math.floor(Math.random() * SHAPE_CONFIG.length)];
    
    // Tamanho base dos itens (largura da tela / colunas) - margem de segurança
    const itemMargin = 6; 
    const cellSize = (width - 40) / gridSize; // 40 é o padding horizontal da tela
    const baseSize = cellSize - (itemMargin * 2); 
    
    // --- Seleção Inteligente de Anomalia ---
    let possibleTypes = ['color_different']; // Nível 1 sempre pode ser cor distinta

    if (level >= 3) possibleTypes.push('shape_different');
    if (level >= 5) possibleTypes.push('color_subtle'); 
    if (level >= 8) possibleTypes.push('size_altered');
    if (level >= 12) possibleTypes.push('opacity_altered');
    
    // Só adiciona rotação se a forma atual permitir (ex: não adianta girar um círculo)
    if (level >= 10 && baseShapeObj.canRotate) {
        possibleTypes.push('rotation_altered');
    }

    const anomalyType = possibleTypes[Math.floor(Math.random() * possibleTypes.length)];

    // --- Geração dos Dados ---
    const gridData = Array.from({ length: totalItems }).map((_, index) => {
        // Objeto Padrão
        let item = {
            id: index,
            color: baseColor,
            shape: baseShapeObj.char,
            size: baseSize,
            opacity: 1,
            rotation: '0deg',
            isAnomaly: false,
        };

        // Aplicação da Anomalia
        if (index === anomalyIndex) {
            item.isAnomaly = true;
            
            switch (anomalyType) {
                case 'color_different':
                    // Garante uma cor totalmente diferente da base
                    let distinct = baseColor;
                    while (distinct === baseColor) {
                        distinct = BASE_COLORS[Math.floor(Math.random() * BASE_COLORS.length)];
                    }
                    item.color = distinct;
                    break;

                case 'shape_different':
                    // Garante uma forma diferente da base
                    let distinctShape = baseShapeObj;
                    while (distinctShape.char === baseShapeObj.char) {
                        distinctShape = SHAPE_CONFIG[Math.floor(Math.random() * SHAPE_CONFIG.length)];
                    }
                    item.shape = distinctShape.char;
                    break;

                case 'color_subtle':
                    item.color = getSubtleColor(baseColor, level);
                    break;

                case 'size_altered':
                    // Define se fica maior ou menor
                    // Hard cap: nunca menor que 65% do tamanho original para manter legibilidade
                    const isSmaller = Math.random() > 0.5;
                    const scaleFactor = isSmaller 
                        ? Math.max(0.65, 0.85 - (level * 0.01)) // Diminui até 0.65
                        : Math.min(1.35, 1.15 + (level * 0.01)); // Aumenta até 1.35
                    item.size = baseSize * scaleFactor;
                    break;

                case 'opacity_altered':
                    // Opacidade nunca menor que 0.5 (senão some no fundo escuro)
                    const opacityVal = Math.max(0.5, 0.8 - (level * 0.01));
                    item.opacity = opacityVal;
                    break;

                case 'rotation_altered':
                    // Gira 180 ou 90 graus
                    item.rotation = Math.random() > 0.5 ? '180deg' : '90deg';
                    break;
            }
        }
        
        return item;
    });

    return { gridData, gridSize };
};