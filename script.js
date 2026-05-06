/*
╔══════════════════════════════════════════════════════════════╗
║                    FLOWTY - INTERATIVIDADE                  ║
║                                                              ║
║  Este arquivo JavaScript adiciona COMPORTAMENTOS ao site    ║
║  Menu mobile, rolagem suave, animações e interações        ║
║                                                              ║
║  📚 Para estudantes: JavaScript é o sistema nervoso        ║
║      Faz as coisas ACONTECEREM e REAGIREM                  ║
╚══════════════════════════════════════════════════════════════╝
*/

/* 
    🚀 INICIALIZAÇÃO - Espera a página carregar completamente
    DOMContentLoaded = todo HTML foi processado e está pronto
    É como esperar todos os móveis chegarem antes de decorar a casa
*/
document.addEventListener("DOMContentLoaded", () => {

    /* 
        📍 DADOS DAS UNIDADES — endereços e URLs do Google Maps
    */
    const UNITS = {
        'unidade-vilaolimpia': {
            name: 'Vila Olímpia',
            address: 'Av. dos Bandeirantes, 2040 - Vila Olímpia, São Paulo - SP',
            mapSrc: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3656.4023773196!2d-46.6853603!3d-23.5937197!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x94ce5757989938f3%3A0xe6bf446ff0399d82!2sAv.%20dos%20Bandeirantes%2C%202040%20-%20Vila%20Ol%C3%ADmpia%2C%20S%C3%A3o%20Paulo%20-%20SP%2C%2004553-001!5e0!3m2!1spt-BR!2sbr!4v1714151000000!5m2!1spt-BR!2sbr'
        },
        'unidade-pari': {
            name: 'Marginal Tietê',
            address: 'R. Dr. Miguel Paulo Capalbo, 166 - Pari, São Paulo - SP',
            mapSrc: 'https://maps.google.com/maps?q=R.+Dr.+Miguel+Paulo+Capalbo,+166,+Pari,+S%C3%A3o+Paulo,+SP&output=embed&hl=pt-BR'
        },
        'unidade-feijo': {
            name: 'Anália Franco',
            address: 'Av. Reg. Feijó, 677 - Vila Reg. Feijó, São Paulo - SP',
            mapSrc: 'https://maps.google.com/maps?q=Av.+Regente+Feij%C3%B3,+677,+Vila+Regente+Feij%C3%B3,+S%C3%A3o+Paulo,+SP&output=embed&hl=pt-BR'
        }
    };

    /* 
        🗺️ ATUALIZA O MAPA E ENDEREÇO conforme a unidade selecionada
    */
    function updateMap(unitKey) {
        const unit = UNITS[unitKey];
        if (!unit) return;

        const mapFrame = document.getElementById('map-frame');
        const mapAddress = document.getElementById('map-address');

        if (mapFrame) mapFrame.src = unit.mapSrc;
        if (mapAddress) mapAddress.innerHTML = `<i class="fas fa-location-dot"></i> ${unit.address}`;

        // Destaca a tab ativa
        document.querySelectorAll('.location-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.unit === unitKey);
        });

        // Sincroniza o select de agendamento
        const selectClinic = document.getElementById('select-clinic');
        if (selectClinic && selectClinic.value !== unitKey) {
            selectClinic.value = unitKey;
            updateBookingButton();
        }
    }

    // Clique nas abas da seção "Onde Estamos"
    document.querySelectorAll('.location-tab').forEach(tab => {
        tab.addEventListener('click', () => updateMap(tab.dataset.unit));
    });

    /* 
        📱 MENU MOBILE - Funcionalidade do menu "hambúrguer"
        No celular, o menu vira um botão que mostra/esconde a navegação
    */
    const mobileMenu = document.getElementById('mobile-menu');  // Busca elemento com ID 'mobile-menu'
    const navLinks = document.getElementById('nav-links');      // Busca elemento com ID 'nav-links'
    
    // 🖱️ Quando clicar no ícone do menu mobile...
    mobileMenu.addEventListener('click', () => {
        navLinks.classList.toggle('active');  // Adiciona ou remove a classe 'active'
        /* 
            📖 Como funciona o toggle:
            - Se não tem classe 'active' → adiciona
            - Se já tem classe 'active' → remove
            - CSS usa essa classe para mostrar/esconder o menu
        */
    });

    /* 
        📱 FECHAR MENU AO CLICAR EM LINK (mobile)
        No celular, quando clica em um item do menu, deve fechar o menu
        Melhora a experiência do usuário
    */
    document.querySelectorAll('.nav-links a').forEach(link => {
        // 🔍 querySelectorAll = busca TODOS os elementos que combinam
        // forEach = executa função para CADA elemento encontrado
        
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');  // Remove classe 'active' = fecha o menu
        });
    });

    /* 
        📅 SISTEMA DE AGENDAMENTO
    */
    const calendar = document.getElementById('calendar');
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    const btnConfirm = document.getElementById('btn-confirm-booking');
    const serviceModal = document.getElementById('service-modal');
    const confirmPopup = document.getElementById('confirm-popup');
    
    /* 
        📦 VARIÁVEIS DE ESTADO DO AGENDAMENTO
        "Estado" = os dados que mudam conforme o usuário interage com a página
        Usamos 'let' pois esses valores vão mudar ao longo do tempo
        Usamos 'null' como valor inicial = "ainda não escolheu nada"
    */
    let selectedDate = null;      // Dia do mês que o usuário clicou no calendário (ex: 15)
    let selectedServices = [];    // Lista de serviços no carrinho (array começa vazio)
    let selectedTime = null;      // Horário escolhido no modal (ex: '14:00')
    let pendingDay = null;        // Guarda o dia temporariamente enquanto o modal de horários está aberto
    let pendingDayEl = null;      // Guarda o elemento HTML do dia para poder destacá-lo depois

    /* 
        🕐 HORÁRIOS DISPONÍVEIS — grade fixa de segunda a sexta
        Um array é como uma lista: cada item fica numa posição (índice 0, 1, 2...)
        Aqui guardamos todos os horários possíveis de agendamento
    */
    const TIME_SLOTS = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'];

    /* 
        📵 HORÁRIOS JÁ RESERVADOS — simulando uma agenda real
        Este objeto simula os horários que já foram agendados por outros clientes
        
        📖 Como ler este objeto:
        - A chave (número antes dos :) é o DIA do mês
        - O valor (array entre []) são os horários já ocupados naquele dia
        - Ex: dia 1 → os horários 09:00, 10:00, 11:00, 14:00, 15:00 e 16:00 estão tomados
        
        Em um sistema real, esses dados viriam de um banco de dados via API
        Aqui usamos dados fixos (hard-coded) para fins de demonstração
    */
    const BOOKED_SLOTS = {
        1:  ['09:00','10:00','11:00','14:00','15:00','16:00'],
        4:  ['08:00','09:00','10:00','12:00','13:00','17:00'],
        5:  ['08:00','09:00','10:00','11:00','13:00','17:00'],
        6:  ['09:00','10:00','11:00','13:00','14:00','15:00'],
        8:  ['08:00','09:00','10:00','11:00','14:00','16:00','17:00'],
        11: ['08:00','09:00','10:00','11:00','12:00','13:00','14:00'],
        13: ['08:00','09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00'],
        14: ['08:00','09:00','11:00','13:00','14:00','15:00'],
        15: ['08:00','09:00','10:00','11:00','12:00','13:00'],
        18: ['08:00','11:00','12:00','13:00','14:00','15:00','16:00'],
        20: ['08:00','09:00','10:00','11:00','12:00','13:00','15:00','16:00','17:00'],
        21: ['09:00','10:00','11:00','12:00','13:00','14:00'],
        22: ['08:00','09:00','10:00','12:00','13:00','14:00','15:00'],
        26: ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00'],
        27: ['08:00','09:00','13:00','14:00','15:00','16:00'],
        28: ['08:00','09:00','10:00','11:00','14:00','15:00','16:00'],
        29: ['09:00','10:00','11:00','12:00','13:00','14:00'],
    };

    /* 
        🏋️ CAPACIDADE POR TIPO DE SERVIÇO
        Cada serviço tem um limite de vagas por dia — por causa da estrutura física da clínica:
        - Tosa: só 2 vagas (mesa específica, demorado)
        - Banho: até 4 vagas (banheiras disponíveis)
        - Consulta, vacina, exame etc.: até 5 vagas
        
        Quando o carrinho tem mais de um serviço, usamos o menor limite (Math.min)
        para garantir que o horário escolhido serve para TODOS os serviços
    */
    function getServiceCapacity() {
        /* 
            Se o carrinho está vazio, não há restrição de capacidade
            Retornamos o total de horários (todos livres)
        */
        if (selectedServices.length === 0) return TIME_SLOTS.length;

        /* 
            .map() transforma cada serviço no seu limite de vagas
            Exemplo: ['Banho Médio', 'Tosa Máquina'] → [4, 2]
            .toLowerCase() garante que 'Tosa' e 'TOSA' sejam tratados igual
        */
        const caps = selectedServices.map(s => {
            const n = s.name.toLowerCase();
            if (n.includes('tosa')) return 2;   // Tosa = mais demorada, menos vagas
            if (n.includes('banho')) return 4;  // Banho = múltiplas banheiras
            return 5;                           // Consulta, vacina, exame = mais rápidos
        });

        /* 
            Math.min(...caps) = pega o MENOR valor do array
            O '...' (spread operator) 'explode' o array em argumentos separados
            Exemplo: Math.min(...[4, 2]) = Math.min(4, 2) = 2
        */
        return Math.min(...caps);
    }

    /* 
        📅 GERAR O CALENDÁRIO VISUALMENTE
        Esta função cria os quadradinhos de dias na tela usando JavaScript
        Em vez de escrever 31 divs no HTML, o JS gera automaticamente!
        
        📖 Como funciona:
        1. Limpa o calendário atual (innerHTML = '')
        2. Cria os cabeçalhos dos dias da semana (Dom, Seg, Ter...)
        3. Cria células vazias para o "offset" (Maio 2026 começa na sexta)
        4. Cria um quadradinho para cada dia do mês com a classe correta
    */
    function generateCalendar() {
        if (!calendar) return;  // Se não encontrou o elemento, sai da função

        /* 
            innerHTML = '' apaga todo o conteúdo anterior do calendário
            Assim a função pode ser chamada novamente para "reiniciar" o calendário
        */
        calendar.innerHTML = '';

        /* 
            📄 CABEÇALHO DOS DIAS DA SEMANA
            Criamos um elemento <div> para cada rótulo de dia
            createElement() = cria elemento HTML via JavaScript
            appendChild() = adiciona o elemento dentro do calendário
        */
        const DAY_LABELS = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
        DAY_LABELS.forEach(label => {
            const h = document.createElement('div');  // Cria um <div> na memória
            h.className = 'calendar-header-day';       // Dá a classe CSS para estilizar
            h.textContent = label;                     // Define o texto ("Dom", "Seg", etc.)
            calendar.appendChild(h);                   // Coloca o div dentro do calendário
        });

        /* 
            🗓️ CONFIGURAÇõES DO MÊS
            Maio 2026 começa na sexta-feira — offset 5 (0=Dom, 1=Seg, ..., 5=Sex)
            Precisamos de 5 células vazias antes do dia 1 para o layout ficar correto
        */
        const firstDayOffset = 5;   // Sexta-feira = índice 5 na semana
        const totalDays = 31;       // Maio tem 31 dias

        /* 
            🛡️ DIAS BLOQUEADOS — finais de semana e dias lotados
            weekendDays = sábados e domingos de Maio 2026 (calculados manualmente)
            fullyBookedDays = dias que não têm NENHUM horário disponível
        */
        const weekendDays = [2,3,9,10,16,17,23,24,30,31];
        const fullyBookedDays = [7, 12, 19, 25];

        /* 
            🟧 CÉLULAS VAZIAS (OFFSET)
            Criamos divs "fantasmas" para empurrar o dia 1 para a coluna correta (sexta)
            Sem elas, o calendário ficaria desalinhado
        */
        for (let i = 0; i < firstDayOffset; i++) {
            const empty = document.createElement('div');
            empty.className = 'calendar-day empty';  // Classe 'empty' = sem fundo, sem cursor
            calendar.appendChild(empty);
        }

        /* 
            🗓️ LOOP PRINCIPAL — cria um quadradinho para cada dia
            'for' repete o código começando em 1 e indo até 31
            Para cada dia, verificamos qual "tipo" ele é e aplicamos a classe correta
        */
        for (let i = 1; i <= totalDays; i++) {
            const day = document.createElement('div');
            day.className = 'calendar-day';  // Classe base para todos os dias
            day.textContent = i;             // Mostra o número do dia

            if (weekendDays.includes(i)) {
                /* 
                    Final de semana: cor cinza, sem clique
                    .includes() verifica se o número está dentro do array
                */
                day.classList.add('weekend');
                day.title = 'Não atendemos finais de semana';  // Tooltip ao passar o mouse

            } else if (fullyBookedDays.includes(i)) {
                /* 
                    Dia totalmente lotado: cor vermelha, sem clique
                    O usuário vê que está cheio mas não consegue selecionar
                */
                day.classList.add('booked');
                day.title = 'Dia totalmente reservado';

            } else {
                /* 
                    Dia disponível: cor verde, com clique!
                    Quando clicado, chama openTimeModal() passando o número do dia
                    e o próprio elemento para poder destacá-lo depois
                */
                day.classList.add('available');
                day.onclick = () => openTimeModal(i, day);
            }

            calendar.appendChild(day);  // Adiciona o dia no calendário
        }
    }

    /* ===================================================
       ⏰ MODAL DE HORÁRIOS
       Abre ao clicar em uma data disponível no calendário.
       Disponibilidade varia conforme o serviço no carrinho.
    =================================================== */

    /* 
        Nomes dos dias da semana em português para exibir no modal de horários
        O índice corresponde ao retorno de Date.getDay(): 0=domingo, 1=segunda, etc.
    */
    const DAY_OF_WEEK_PT = ['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];

    /* 
        🔓 ABRIR O MODAL DE HORÁRIOS
        
        Parâmetros:
        - day: número do dia clicado (ex: 15)
        - element: o elemento HTML do quadradinho do dia
        
        Lógica de disponibilidade:
        1. Se não há serviço no carrinho → todos os horários aparecem livres (sem restrição)
        2. Se há serviço → aplica BOOKED_SLOTS (já reservados) e limite de capacidade
    */
    window.openTimeModal = function(day, element) {
        /* 
            Guardamos o dia e o elemento em variáveis 'pendentes'
            Isso porque o usuário ainda não confirmou o horário
            Só passamos para 'selected' quando ele escolher o horário
        */
        pendingDay = day;
        pendingDayEl = element;

        /* 
            🗓️ CALCULAR O DIA DA SEMANA
            new Date(ano, mês, dia) cria uma data JavaScript
            Atenção: mês começa do 0! Janeiro=0, Fevereiro=1, ... Maio=4
            .getDay() retorna 0 (domingo) a 6 (sábado)
        */
        const date = new Date(2026, 4, day); // month 4 = Maio
        const dayName = DAY_OF_WEEK_PT[date.getDay()];  // Ex: 'segunda-feira'

        /* 
            🧠 LÓGICA DE DISPONIBILIDADE DE HORÁRIOS
            hasService = usuário tem pelo menos um serviço no carrinho?
            preBooked  = horários já reservados NESTE dia (do BOOKED_SLOTS)
            freeSlots  = horários que NÃO estão em preBooked
            capacity   = quantas vagas o serviço escolhido permite
            freeAllowed  = horários livres dentro da capacidade permitida (clicavéis)
            freeOverflow = horários livres mas fora da capacidade (bloqueados por falta de vaga)
        */
        const hasService  = selectedServices.length > 0;
        const preBooked   = hasService ? (BOOKED_SLOTS[day] || []) : [];
        /* 
            .filter() cria um NOVO array com só os itens que passam no teste
            Aqui: só os horários que NÃO estão no array preBooked
            O '!' inverte a condição: !true = false, !false = true
        */
        const freeSlots   = TIME_SLOTS.filter(t => !preBooked.includes(t));
        const capacity    = getServiceCapacity();
        /* 
            .slice(0, capacity) pega apenas os primeiros 'capacity' itens
            Ex: capacity=2 e freeSlots=['08:00','09:00','10:00'] → freeAllowed=['08:00','09:00']
                                                                    freeOverflow=['10:00']
        */
        const freeAllowed  = hasService ? freeSlots.slice(0, capacity) : freeSlots;
        const freeOverflow = hasService ? freeSlots.slice(capacity) : [];

        /* 
            💡 MENSAGEM DE DICA ACIMA DOS HORÁRIOS
            Usa o operador ternário: condição ? 'se true' : 'se false'
            É uma forma curta de escrever um if/else
        */
        let serviceHint = '';
        if (selectedServices.length === 0) {
            serviceHint = `<p class="time-hint time-hint-neutral"><i class="fas fa-info-circle"></i> Adicione um serviço ao carrinho para ver a disponibilidade específica.</p>`;
        } else {
            /* 
                .join(', ') une todos os nomes com vírgula
                Ex: ['Banho Médio', 'Tosa Máquina'] → 'Banho Médio, Tosa Máquina'
            */
            const names = selectedServices.map(s => s.name).join(', ');
            const n = freeAllowed.length;
            serviceHint = `<p class="time-hint"><i class="fas fa-check-circle"></i> <strong>${names}</strong> — ${n} horário${n !== 1 ? 's' : ''} disponível${n !== 1 ? 'is' : ''} para este serviço</p>`;
        }

        /* 
            🎨 CONSTRUIR O HTML DOS BOTÕES DE HORÁRIO
            .map() transforma cada horário em um botão HTML correspondente
            O estado do botão muda dependendo de como está classificado:
            - preBooked → botão vermelho + 'disabled' (não clicavél)
            - freeOverflow → botão laranja + 'disabled' (sem vaga para o serviço)
            - disponível → botão amarelo + onclick para selectTime()
        */
        const slotsHTML = TIME_SLOTS.map(t => {
            if (preBooked.includes(t)) {
                return `<button class="time-slot ts-booked" disabled><i class="fas fa-times-circle"></i>${t}</button>`;
            } else if (freeOverflow.includes(t)) {
                return `<button class="time-slot ts-capacity" disabled title="Sem vagas para este serviço"><i class="fas fa-lock"></i>${t}</button>`;
            } else {
                return `<button class="time-slot ts-available" onclick="selectTime('${t}', this)"><i class="fas fa-check-circle"></i>${t}</button>`;
            }
        }).join('');  // .join('') une tudo em uma única string HTML

        /* 
            📝 INJETAR O HTML NO MODAL
            innerHTML define o conteúdo HTML interno de um elemento
            Template literals (crase) permitem escrever HTML com variáveis ${} inline
        */
        document.getElementById('time-modal-body').innerHTML = `
            <div class="time-modal-date-row">
                <div class="time-modal-day-badge">${day}</div>
                <div class="time-modal-date-info">
                    <span class="time-modal-month-label">Maio 2026</span>
                    <span class="time-modal-dayname">${dayName}</span>
                </div>
            </div>
            ${serviceHint}
            <div class="time-slots-legend">
                <span><span class="ts-dot ts-dot-available"></span>Disponível</span>
                <span><span class="ts-dot ts-dot-booked"></span>Reservado</span>
                <span><span class="ts-dot ts-dot-capacity"></span>Sem vagas</span>
            </div>
            <div class="time-slots-grid">${slotsHTML}</div>
        `;

        /* 
            🔔 EXIBIR O MODAL
            'block' torna o elemento visível (estava 'none' = escondido)
            O fundo escuro (overlay) é o próprio .modal com position:fixed
        */
        document.getElementById('time-modal').style.display = 'block';
    };

    /* 
        ✅ CONFIRMAR A SELEÇÃO DO HORÁRIO
        Chamada quando o usuário clica em um botão de horário no modal
        
        Parâmetros:
        - time: string do horário (ex: '14:00')
        - btn: o botão HTML que foi clicado
    */
    window.selectTime = function(time, btn) {
        /* 
            Remove o destaque de TODOS os botões antes de marcar o novo
            Assim nunca fica dois botões marcados ao mesmo tempo
        */
        document.querySelectorAll('.time-slot').forEach(b => b.classList.remove('ts-selected'));
        btn.classList.add('ts-selected');  // Marca o botão clicado com borda/fundo diferente
        selectedTime = time;               // Salva o horário escolhido na variável de estado

        /* 
            ⏲️ setTimeout() executa o código após um atraso (280ms)
            Por quê? Para o usuário ver o botão sendo destacado antes do modal fechar
            Sem o delay, o modal fecharia instantâneamente sem feedback visual
            280 milissegundos = 0,28 segundos (tempo suficiente para notar)
        */
        setTimeout(() => {
            /* 
                Remove o destaque de TODOS os dias e coloca só no dia escolhido
                Assim o calendário fica com o dia selecionado destacado em amarelo
            */
            document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
            if (pendingDayEl) pendingDayEl.classList.add('selected');

            selectedDate = pendingDay;   // Confirma o dia (de 'pendente' para 'selecionado')
            document.getElementById('time-modal').style.display = 'none';  // Fecha o modal
            updateBookingButton();       // Atualiza o botão de confirmar
        }, 280);
    };

    window.closeTimeModal = function() {
        document.getElementById('time-modal').style.display = 'none';  // Esconde o modal
    };

    window.openServiceModal = function(type) {
        const body = document.getElementById('modal-body');
        let content = '';

        if (type === 'banho') {
            content = `
                <h3 class="modal-title"><i class="fas fa-shower"></i> Banho</h3>
                <p class="modal-subtitle">Preço de acordo com o porte do cão</p>
                <div class="modal-price-list">
                    <div class="modal-price-row" onclick="addService('Banho Micro', 39.90)">
                        <span>Micro</span><strong>R$ 39,90</strong>
                    </div>
                    <div class="modal-price-row" onclick="addService('Banho Pequeno', 49.00)">
                        <span>Pequeno</span><strong>R$ 49,00</strong>
                    </div>
                    <div class="modal-price-row" onclick="addService('Banho Médio', 69.00)">
                        <span>Médio</span><strong>R$ 69,00</strong>
                    </div>
                    <div class="modal-price-row" onclick="addService('Banho Grande', 89.00)">
                        <span>Grande</span><strong>R$ 89,00</strong>
                    </div>
                    <div class="modal-price-row" onclick="addService('Banho Extra Grande', 109.00)">
                        <span>Extra Grande</span><strong>R$ 109,00</strong>
                    </div>
                </div>`;

        } else if (type === 'tosa') {
            content = `
                <h3 class="modal-title"><i class="fas fa-cut"></i> Tosa</h3>
                <div class="modal-tabs">
                    <button class="modal-tab active" onclick="switchModalTab(this, 'tab-maquina')">Máquina</button>
                    <button class="modal-tab" onclick="switchModalTab(this, 'tab-filhote')">Filhote</button>
                    <button class="modal-tab" onclick="switchModalTab(this, 'tab-tesoura')">Tesoura</button>
                    <button class="modal-tab" onclick="switchModalTab(this, 'tab-adicionais')">Adicionais</button>
                </div>

                <div id="tab-maquina" class="modal-tab-content active">
                    <p class="modal-subtitle">Tosa com Máquina</p>
                    <div class="modal-price-list">
                        <div class="modal-price-row" onclick="addService('Tosa Máquina Micro', 69.00)"><span>Micro</span><strong>R$ 69,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Tosa Máquina Pequeno', 99.00)"><span>Pequeno</span><strong>R$ 99,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Tosa Máquina Médio', 120.00)"><span>Médio</span><strong>R$ 120,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Tosa Máquina Grande', 150.00)"><span>Grande</span><strong>R$ 150,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Tosa Máquina Extra Grande', 170.00)"><span>Extra Grande</span><strong>R$ 170,00</strong></div>
                    </div>
                </div>

                <div id="tab-filhote" class="modal-tab-content">
                    <p class="modal-subtitle">Tosa Filhote</p>
                    <div class="modal-price-list">
                        <div class="modal-price-row" onclick="addService('Tosa Filhote Micro', 99.00)"><span>Micro</span><strong>R$ 99,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Tosa Filhote Pequeno', 120.00)"><span>Pequeno</span><strong>R$ 120,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Tosa Filhote Médio', 150.00)"><span>Médio</span><strong>R$ 150,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Tosa Filhote Grande', 170.00)"><span>Grande</span><strong>R$ 170,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Tosa Filhote Extra Grande', 190.00)"><span>Extra Grande</span><strong>R$ 190,00</strong></div>
                    </div>
                </div>

                <div id="tab-tesoura" class="modal-tab-content">
                    <p class="modal-subtitle">Tosa na Tesoura</p>
                    <div class="modal-price-list">
                        <div class="modal-price-row" onclick="addService('Tosa Tesoura Micro', 120.00)"><span>Micro</span><strong>R$ 120,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Tosa Tesoura Pequeno', 150.00)"><span>Pequeno</span><strong>R$ 150,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Tosa Tesoura Médio', 190.00)"><span>Médio</span><strong>R$ 190,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Tosa Tesoura Grande', 230.00)"><span>Grande</span><strong>R$ 230,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Tosa Tesoura Extra Grande', 250.00)"><span>Extra Grande</span><strong>R$ 250,00</strong></div>
                    </div>
                </div>

                <div id="tab-adicionais" class="modal-tab-content">
                    <p class="modal-subtitle">Adicionais</p>
                    <div class="modal-price-list">
                        <div class="modal-price-row" onclick="addService('Penteados', 15.00)"><span>Penteados</span><strong>R$ 15,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Escovação Dentária', 10.00)"><span>Escovação Dentária</span><strong>R$ 10,00</strong></div>
                        <div class="modal-price-row" onclick="addService('Corte de Unhas', 10.00)"><span>Corte de Unhas</span><strong>R$ 10,00</strong></div>
                    </div>
                </div>`;

        } else if (type === 'clinica') {
            content = `
                <h3 class="modal-title"><i class="fas fa-stethoscope"></i> Serviços Clínicos</h3>
                <div class="modal-price-list">
                    <div class="modal-price-row" onclick="addService('Consulta Geral', 150.00)">
                        <span>Consulta Geral</span><strong>R$ 150,00</strong>
                    </div>
                    <div class="modal-price-row" onclick="addService('Vacina V10', 95.00)">
                        <span>Vacina V10</span><strong>R$ 95,00</strong>
                    </div>
                </div>`;
        }

        body.innerHTML = content;
        serviceModal.style.display = 'block';
    }

    window.switchModalTab = function(btn, tabId) {
        /* 
            Essa função troca o painel visível dentro do modal de Tosa
            (abas: Máquina / Filhote / Tesoura / Adicionais)
        */

        /* 
            .closest() sobe na árvore HTML procurando o ancestral mais próximo
            com aquela classe ou seletor — ?. evita erro se não encontrar
        */
        btn.closest('.modal-tab-content')?.classList.remove('active');

        /* 
            Remove 'active' de todos os botões de aba, depois marca só o clicado
        */
        btn.parentElement.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');
        btn.closest('[id]')?.classList.remove('active');

        /* 
            Esconde todos os painéis de conteúdo e exibe apenas o selecionado
        */
        document.querySelectorAll('.modal-tab-content').forEach(c => c.classList.remove('active'));
        const target = document.getElementById(tabId);  // Encontra o painel pelo ID
        if (target) target.classList.add('active');       // Exibe ele
    }

    /* 
        🛍️ ADICIONAR SERVIÇO AO CARRINHO
        Chamado quando o usuário clica em um item de preço em qualquer modal
        
        Parâmetros:
        - name: nome do serviço (ex: 'Banho Médio')
        - price: preço como número (ex: 69.00)
    */
    window.addService = function(name, price) {
        /* 
            .push() adiciona um novo item no FINAL do array
            Criamos um objeto { name, price } para guardar os dois dados juntos
            Isso é equivalente a escrever { name: name, price: price }
        */
        selectedServices.push({ name, price });
        updateCart();  // Redesenha o carrinho com o novo item

        /* 
            Fecha qualquer modal aberto após a seleção
            O usuário retorna para a tela principal com o carrinho atualizado
        */
        serviceModal.style.display = 'none';
        const cm = document.getElementById('clinic-service-modal');
        if (cm) cm.style.display = 'none';  // Fecha modal clínica também, caso esteja aberto

        /* 
            ⚠️ VALIDAÇÃO INTELIGENTE DE HORÁRIO
            Problema: usuário escolheu horário ANTES de adicionar o serviço
            Pode ser que o horário escolhido não tenha vaga para este novo serviço!
            Por isso, após adicionar, verificamos se o horário ainda é válido
        */
        if (selectedTime && selectedDate) {
            /* 
                Recalcula a disponibilidade com o serviço recém-adicionado
                (getServiceCapacity() já considera o novo item no array)
            */
            const preBooked  = BOOKED_SLOTS[selectedDate] || [];
            const freeSlots  = TIME_SLOTS.filter(t => !preBooked.includes(t));
            const capacity   = getServiceCapacity();
            const freeAllowed = freeSlots.slice(0, capacity);

            /* 
                Se o horário antes escolhido já não está na lista de horários permitidos...
                Limpa tudo e avisa o usuário para escolher novamente
            */
            if (!freeAllowed.includes(selectedTime)) {
                selectedTime = null;  // Apaga o horário inválido
                document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('selected'));
                selectedDate = null;  // Apaga a data também (precisa escolher tudo de novo)
                pendingDay = null;
                pendingDayEl = null;
                /* 
                    showToast() exibe uma notificação temporária no canto da tela
                    Como um aviso que aparece e desaparece sozinho após 4 segundos
                */
                showToast(`O horário anterior não está disponível para "${name}". Por favor, selecione uma nova data e horário.`);
            }
        }
    }

    /* ===================================================
       🏥 DADOS DOS SERVIÇOS CLÍNICOS
       Um objeto JavaScript que funciona como um "banco de dados" local.
       Cada chave (ex: 'consulta') corresponde a um serviço da clínica.
       
       📖 Estrutura de cada serviço:
       - icon:       classe do Font Awesome para o ícone
       - name:       nome exibido no modal
       - desc:       descrição técnica do serviço
       - importance: texto educativo sobre por que o serviço é importante
       - priceLabel: preço formatado como texto (para exibir)
       - price:      preço como número (para calcular o total do carrinho)
       - cartName:   nome que aparecerá no carrinho
       
       Por que guardamos o preço em dois formatos?
       'R$ 150,00' (texto) é para mostrar bonito na tela
       150.00 (número) é para fazer cálculos (somar valores do carrinho)
    =================================================== */
    const CLINIC_SERVICES = {
        consulta: {
            icon: 'fa-stethoscope',
            name: 'Consulta Veterinária',
            desc: 'Avaliação clínica completa realizada por médico veterinário especializado, com exame físico, anamnese detalhada e orientações personalizadas.',
            importance: 'Consultas regulares permitem identificar doenças precocemente, antes que os sintomas se tornem graves. A detecção antecipada aumenta significativamente as chances de tratamento bem-sucedido e prolonga a vida saudável do seu pet.',
            priceLabel: 'R$ 150,00',
            price: 150.00,
            cartName: 'Consulta Veterinária'
        },
        exames: {
            icon: 'fa-flask',
            name: 'Exames Laboratoriais',
            desc: 'Hemograma completo, bioquímicos séricos, urinálise e outros exames diagnósticos realizados em laboratório parceiro com resultados rápidos.',
            importance: 'Exames laboratoriais revelam alterações internas muito antes dos sintomas clínicos surgirem. São fundamentais em check-ups anuais e indispensáveis antes de qualquer procedimento anestésico.',
            priceLabel: 'a partir de R$ 120,00',
            price: 120.00,
            cartName: 'Exames Laboratoriais'
        },
        ultrassom: {
            icon: 'fa-wave-square',
            name: 'Ultrassonografia',
            desc: 'Imagem diagnóstica por ultrassom dos órgãos abdominais e torácicos, realizada por veterinário especialista em diagnóstico por imagem.',
            importance: 'Permite visualizar tumores, gravidez, alterações renais, hepáticas e cardíacas com alta precisão e sem necessidade de cirurgia. É um exame indolor e seguro para o animal.',
            priceLabel: 'R$ 250,00',
            price: 250.00,
            cartName: 'Ultrassonografia'
        },
        raiox: {
            icon: 'fa-radiation',
            name: 'Raio-X Digital',
            desc: 'Radiografia digital de alta resolução para avaliação do sistema ósseo, torácico e abdominal, com laudo emitido em minutos.',
            importance: 'Indispensável para diagnóstico de fraturas, pneumonias, cardiomegalias e corpos estranhos ingeridos. A radiografia digital reduz a exposição à radiação e fornece imagens de superior qualidade.',
            priceLabel: 'R$ 180,00',
            price: 180.00,
            cartName: 'Raio-X Digital'
        },
        vacinas: {
            icon: 'fa-syringe',
            name: 'Vacinação',
            desc: 'Protocolo vacinal completo para cães e gatos, incluindo V8, V10, antirrábica, gripe felina e demais vacinas recomendadas por faixa etária.',
            importance: 'A vacinação é a maneira mais eficaz de prevenir doenças graves como Parvovirose, Cinomose, Leptospirose e Raiva. Manter o calendário vacinal em dia protege seu pet e toda a família.',
            priceLabel: 'a partir de R$ 85,00',
            price: 85.00,
            cartName: 'Vacinação'
        },
        microchip: {
            icon: 'fa-microchip',
            name: 'Microchipagem',
            desc: 'Implante subcutâneo de microchip de identificação com registro em banco de dados nacional, procedimento rápido e praticamente indolor.',
            importance: 'O microchip é a identificação permanente mais segura para animais domésticos. Facilita a localização do tutor em caso de fuga, perda ou roubo, sendo exigido em viagens internacionais.',
            priceLabel: 'R$ 90,00',
            price: 90.00,
            cartName: 'Microchipagem'
        },
        cirurgia: {
            icon: 'fa-kit-medical',
            name: 'Cirurgias',
            desc: 'Centro cirúrgico equipado com monitoramento anestésico digital para procedimentos eletivos e de urgência em cães, gatos e animais exóticos.',
            importance: 'Cirurgias realizadas em ambiente adequado, com equipe especializada e monitoramento constante, garantem segurança máxima ao paciente e recuperação mais rápida.',
            priceLabel: 'a partir de R$ 800,00',
            price: 800.00,
            cartName: 'Cirurgia'
        },
        castracao: {
            icon: 'fa-venus-mars',
            name: 'Castração',
            desc: 'Procedimento cirúrgico de esterilização para cães e gatos de ambos os sexos, realizado com anestesia inalatória e monitoramento completo.',
            importance: 'Além de contribuir com o controle da superpopulação animal, a castração reduz em até 90% o risco de tumores mamários, elimina o risco de piometra e diminui comportamentos agressivos e errantes.',
            priceLabel: 'a partir de R$ 350,00',
            price: 350.00,
            cartName: 'Castração'
        },
        tartaro: {
            icon: 'fa-tooth',
            name: 'Limpeza de Tártaro',
            desc: 'Profilaxia dentária com ultrassom para remoção de placa bacteriana e cálculo dental, seguida de polimento e aplicação de flúor.',
            importance: 'A saúde bucal impacta diretamente coração, rins e fígado. Bactérias da boca entram na corrente sanguínea e causam endocardite e insuficiência renal. Limpezas anuais são essenciais para a longevidade do pet.',
            priceLabel: 'a partir de R$ 280,00',
            price: 280.00,
            cartName: 'Limpeza de Tártaro'
        },
        ortopedia: {
            icon: 'fa-bone',
            name: 'Ortopedia Veterinária',
            desc: 'Diagnóstico e tratamento de enfermidades ósseas, articulares e musculares, incluindo fraturas, displasias, ruptura de ligamentos e artrose.',
            importance: 'Problemas ortopédicos não tratados evoluem para dor crônica e perda progressiva de mobilidade. O diagnóstico precoce e o tratamento adequado garantem qualidade de vida e autonomia ao animal.',
            priceLabel: 'consulte',
            price: 0,
            cartName: 'Ortopedia'
        }
    };

    /* 
        🔍 ABRIR O MODAL DE DETALHE DO SERVIÇO CLÍNICO
        Chamado quando o usuário clica em uma tag de serviço na seção Clínica
        
        Parâmetro:
        - type: chave do objeto CLINIC_SERVICES (ex: 'consulta', 'vacinas')
    */
    window.openClinicServiceModal = function(type) {
        const s = CLINIC_SERVICES[type];  // Busca os dados do serviço pelo nome da chave
        if (!s) return;  // Se não encontrou (tipo inválido), sai sem fazer nada

        /* 
            Operador ternário: condição ? 'se verdadeiro' : 'se falso'
            Se o serviço tem preço (s.price > 0) → botão 'Adicionar ao Carrinho'
            Se não tem preço fixo (ex: ortopedia) → link 'Solicitar Orçamento'
        */
        const addBtn = s.price > 0
            ? `<button class="btn btn-primary clinic-add-btn" onclick="addService('${s.cartName}', ${s.price})">
                   <i class="fas fa-cart-plus"></i> Adicionar ao Carrinho
               </button>`
            : `<a href="#contato" class="btn btn-primary clinic-add-btn" onclick="closeClinicServiceModal()">
                   <i class="fas fa-phone"></i> Solicitar Orçamento
               </a>`;

        /* 
            Cria o HTML completo do modal usando template literal (crases)
            O $ { } dentro permite inserir variáveis JavaScript dentro do HTML
            Este HTML é injetado direto no elemento #clinic-modal-body
        */
        document.getElementById('clinic-modal-body').innerHTML = `
            <div class="csm-header">
                <div class="csm-icon"><i class="fas ${s.icon}"></i></div>
                <div class="csm-titles">
                    <h3 class="csm-name">${s.name}</h3>
                    <p class="csm-desc">${s.desc}</p>
                </div>
            </div>

            <div class="csm-importance">
                <h4><i class="fas fa-heart-pulse"></i> Por que é importante?</h4>
                <p>${s.importance}</p>
            </div>

            <div class="csm-footer">
                <div class="csm-price">
                    <span class="csm-price-label">Valor</span>
                    <span class="csm-price-value">${s.priceLabel}</span>
                </div>
                ${addBtn}
            </div>`;

        document.getElementById('clinic-service-modal').style.display = 'block';  // Exibe o modal
    };

    window.closeClinicServiceModal = function() {
        document.getElementById('clinic-service-modal').style.display = 'none';  // Esconde o modal
    };

    /* 
        🔮 FECHAR MODAL CLÍNICA AO CLICAR FORA DELE
        Quando o usuário clica no fundo escuro (overlay) em vez do botão X,
        o modal também deve fechar. Isso melhora a experiência do usuário.
        'e.target' é o elemento exatamente onde o clique aconteceu
        Se o clique foi no overlay (.modal) e não em algo dentro dele, fecha.
    */
    window.addEventListener('click', function(e) {
        const cm = document.getElementById('clinic-service-modal');
        if (e.target === cm) cm.style.display = 'none';
    });

    /* ===================================================
       🛍️ TROCAR ABA NO PETSHOP (Petshop / Farmácia)
       Mesma lógica das abas do modal: remove 'active' de tudo,
       depois adiciona 'active' apenas na aba e no painel corretos.
    =================================================== */
    window.switchPetshopTab = function(btn, tabId) {
        document.querySelectorAll('.petshop-tab').forEach(t => t.classList.remove('active'));         // Desativa todos os botões
        document.querySelectorAll('.petshop-tab-content').forEach(c => c.classList.remove('active')); // Esconde todos os painéis
        btn.classList.add('active');                                                                   // Ativa o botão clicado
        const target = document.getElementById(tabId);
        if (target) target.classList.add('active');  // Exibe o painel correspondente
    };

    /* 
        🛒 ATUALIZAR O CARRINHO VISUALMENTE
        Esta função redesenha o HTML do carrinho toda vez que algo muda
        (serviço adicionado ou removido)
    */
    function updateCart() {
        if (selectedServices.length === 0) {
            /* 
                Carrinho vazio: mostra mensagem e zera o total
            */
            cartItems.innerHTML = '<p class="empty-msg">Nenhum serviço selecionado</p>';
            cartTotal.textContent = 'R$ 0,00';
        } else {
            /* 
                .map() transforma cada serviço em uma linha HTML do carrinho
                O índice (index) é usado na função removeService para saber qual remover
                .join('') une todas as strings em uma só (sem separador)
            */
            cartItems.innerHTML = selectedServices.map((s, index) => `
                <div class="cart-item">
                    <span>${s.name}</span>
                    <strong>R$ ${s.price.toFixed(2)}</strong>
                    <!-- toFixed(2) formata o número com 2 casas decimais: 69 → 69.00 -->
                    <i class="fas fa-trash" onclick="removeService(${index})" style="cursor:pointer; color:red"></i>
                </div>
            `).join('');
            
            /* 
                .reduce() é como uma "acumuladora":
                Começa do zero (acc=0) e vai SOMANDO o preço de cada serviço
                Exemplo: [69, 99] → 0+69=69 → 69+99=168 → retorna 168
            */
            const total = selectedServices.reduce((acc, curr) => acc + curr.price, 0);
            cartTotal.textContent = `R$ ${total.toFixed(2)}`;
        }
        updateBookingButton();  // Verifica se pode habilitar o botão 'Confirmar'
    }

    /* 
        🗑️ REMOVER SERVIÇO DO CARRINHO
        Parâmetro: index = posição do serviço no array (0, 1, 2...)
        .splice(index, 1) remove 1 item a partir da posição indicada
        Exemplo: ['Banho', 'Tosa'].splice(0, 1) → ['Tosa']
    */
    window.removeService = function(index) {
        selectedServices.splice(index, 1);  // Remove o item do array
        updateCart();                       // Redesenha o carrinho sem esse item
    }

    /* 
        🔘 HABILITAR / DESABILITAR BOTÃO 'CONFIRMAR'
        A validação completa acontece no clique (btn.onclick abaixo)
        Aqui só liberamos o botão para ser clicado
    */
    function updateBookingButton() {
        const clinicSelect = document.getElementById('select-clinic');
        const clinicValue = clinicSelect ? clinicSelect.value : '';
        if (btnConfirm) btnConfirm.disabled = false; // Botão sempre clicavél; validação é feita no onclick
    }

    /* 
        🔔 TOAST — Notificação temporária na tela
        Um "toast" é como uma mensagem que aparece no canto da tela por alguns
        segundos e depois some automaticamente — como torrada saindo da torradeira!
        
        Funciona usando CSS: .visible muda opacity e visibility
        clearTimeout() cancela o timer anterior para evitar comportamentos estranhos
        se o usuário disparar vários toasts rápido seguidos
    */
    let toastTimer = null;  // Guarda o ID do timer para poder cancelar
    function showToast(message) {
        const toast = document.getElementById('booking-toast');
        const msg   = document.getElementById('toast-message');
        if (!toast || !msg) return;  // Sai se os elementos não existirem

        msg.textContent = message;          // Define o texto da mensagem
        toast.classList.add('visible');     // Torna visível (CSS anima com opacidade)

        clearTimeout(toastTimer);           // Cancela timer anterior (se houver)
        /* 
            setTimeout() agenda uma função para rodar após 4000ms (4 segundos)
            Retorna um ID que guardamos em toastTimer para poder cancelar se necessário
        */
        toastTimer = setTimeout(() => toast.classList.remove('visible'), 4000);
    }

    if (document.getElementById('select-clinic')) {
        document.getElementById('select-clinic').addEventListener('change', function() {
            updateBookingButton();
            if (this.value) updateMap(this.value);
        });
    }

    if (btnConfirm) {
        /* 
            🗳️ CLIQUE NO BOTÃO 'CONFIRMAR AGENDAMENTO'
            Antes de confirmar, validamos TUDO em ordem:
            1. Usuário escolheu uma unidade?
            2. Usuário clicou em uma data no calendário?
            3. Usuário escolheu um horário no modal?
            4. Usuário adicionou ao menos um serviço?
            
            'return' para a função imediatamente se a condição não for atendida
            Só chega ao final se TUDO estiver correto → exibe o popup de confirmação
        */
        btnConfirm.onclick = () => {
            const clinicSelect = document.getElementById('select-clinic');
            const clinicValue  = clinicSelect ? clinicSelect.value : '';

            /* 📍 Validação 1: unidade selecionada? */
            if (!clinicValue) {
                showToast('Selecione uma unidade antes de confirmar.');
                return;  // Para aqui se não escolheu unidade
            }
            /* 📅 Validação 2: data selecionada no calendário? */
            if (!selectedDate) {
                showToast('Clique em uma data disponível no calendário.');
                return;
            }
            /* ⏰ Validação 3: horário escolhido no modal? */
            if (!selectedTime) {
                showToast('Escolha um horário clicando em uma data do calendário.');
                return;
            }
            /* 🛍️ Validação 4: ao menos um serviço no carrinho? */
            if (selectedServices.length === 0) {
                showToast('Adicione pelo menos um serviço ao carrinho.');
                return;
            }

            /* 
                Tudo válido! Monta o resumo e exibe o popup de confirmação.
                .selectedOptions[0].text = texto da opção selecionada no <select>
                Exemplo: 'Vila Olímpia — Av. dos Bandeirantes, 2040'
            */
            const clinicName = clinicSelect.selectedOptions[0].text;
            document.getElementById('confirmation-details').innerHTML = `
                Unidade: <strong>${clinicName}</strong><br>
                Data: <strong>${selectedDate}/05/2026 às ${selectedTime}</strong><br>
                Serviços: <strong>${selectedServices.map(s => s.name).join(', ')}</strong><br>
                Total: <strong>${cartTotal.textContent}</strong>
            `;
            confirmPopup.style.display = 'block';
        }
    }

    /* 
        🔄 FECHAR O POPUP E REINICIAR O AGENDAMENTO
        Após o usuário ver a confirmação e clicar 'Fechar',
        todos os estados são resetados para os valores iniciais
        é como se o formulário fosse apagado para uma nova tentativa
    */
    window.closeConfirmation = function() {
        confirmPopup.style.display = 'none';  // Esconde o popup

        /* Volta todas as variáveis de estado ao valor inicial */
        selectedDate = null;
        selectedTime = null;
        pendingDay = null;
        pendingDayEl = null;
        selectedServices = [];  // Array vazio = carrinho zerado

        document.getElementById('select-clinic').value = '';  // Limpa o select
        generateCalendar();  // Regera o calendário (remove o dia destacado)
        updateCart();        // Regera o carrinho (mostra 'Nenhum serviço')
    }

    /* 
        ❌ FECHAR MODAL DE SERVIÇOS AO CLICAR NO X OU FORA
        closeBtn = o botão × no canto do modal
        window.onclick = verifica todo clique na página:
            se foi no overlay do modal (fundo escuro) → fecha o modal
    */
    const closeBtn = document.querySelector('.close-modal');
    if (closeBtn) closeBtn.onclick = () => serviceModal.style.display = 'none';

    window.onclick = (event) => {
        if (event.target === serviceModal) serviceModal.style.display = 'none';
        if (event.target === document.getElementById('time-modal')) closeTimeModal();
    }

    generateCalendar();

    /* 
        ⬆️ BOTÃO VOLTAR AO TOPO
        Aparece quando o usuário rola mais de 300px
    */
    const scrollTopBtn = document.getElementById('scroll-top');
    if (scrollTopBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 300) {
                scrollTopBtn.classList.add('visible');
            } else {
                scrollTopBtn.classList.remove('visible');
            }
        });

        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* 
        🎯 ROLAGEM SUAVE PERSONALIZADA
        Quando clica em links internos (#sobre, #clinica), rola suavemente
        Sem isso, a página "pula" bruscamente para a seção
    */
    const links = document.querySelectorAll('a[href^="#"]');  // Busca links que começam com #
    /* 
        📖 Explicação do seletor:
        a[href^="#"] = elementos <a> onde atributo href COMEÇA COM #
        ^ = "começa com" (regex básico)
        Encontra: #home, #sobre, #clinica, etc.
        Não encontra: https://google.com, mailto:email@teste.com
    */
    
    links.forEach(link => {  // Para cada link interno encontrado...
        link.addEventListener('click', function(e) {  // Quando clicar...
            
            const targetId = this.getAttribute('href');  // Pega destino: #historia, #clinica...
            if (targetId === '#') return;  // Se for só #, não faz nada (evita erros)
            
            e.preventDefault();  // CANCELA comportamento padrão do link
            /* 
                📖 Por que preventDefault()?
                Normalmente, link interno faz página "pular" para seção
                Cancelamos isso para controlarmos a rolagem manualmente
            */
            
            const targetElement = document.querySelector(targetId);  // Encontra seção de destino
            
            if (targetElement) {  // Se encontrou a seção...
                /* 
                    🧮 CÁLCULO DA POSIÇÃO CORRETA
                    Precisamos considerar a altura do menu fixo (sticky header)
                */
                const headerOffset = 80;  // Altura do menu (80px)
                const elementPosition = targetElement.getBoundingClientRect().top;  // Posição da seção
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;  // Posição final
                
                /* 
                    📖 Explicação do cálculo:
                    - getBoundingClientRect().top = distância da seção até topo da janela VISÍVEL
                    - window.pageYOffset = quanto já foi rolado (posição atual do scroll)
                    - headerOffset = espaço que queremos deixar para o menu não cobrir o conteúdo
                    - Resultado = posição exata onde queremos parar o scroll
                */

                window.scrollTo({
                    top: offsetPosition,     // Vai até esta posição
                    behavior: "smooth"      // Rolagem suave (CSS scroll-behavior como backup)
                });
            }
        });
    });
});