document.addEventListener('DOMContentLoaded', () => {
    const valorPorTarefa = 0.84;
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    const mesadaLoloSpan = document.getElementById('mesadaLolo');
    const mesadaMayMaySpan = document.getElementById('mesadaMayMay');
    const dataInput = document.getElementById('dataInput');
    const listaHistorico = document.getElementById('listaHistorico');
    const totalLoloMesSpan = document.getElementById('totalLoloMes');
    const totalMayMayMesSpan = document = document.getElementById('totalMayMayMes');
    const mesSelector = document.getElementById('mesSelector');

    let historico = JSON.parse(localStorage.getItem('historicoMesada')) || {};

    function getTodayDate() {
        return new Date().toISOString().slice(0, 10);
    }
    
    function formatarDinheiro(valor) {
        return `R$ ${valor.toFixed(2).replace('.', ',')}`;
    }

    // Função central que atualiza os valores e salva o estado
    function atualizarTudo() {
        const dataSelecionada = dataInput.value;
        let tarefasLolo = 0;
        let tarefasMayMay = 0;

        // Salva o estado atual dos checkboxes para a data selecionada
        const estadoAtual = {
            lolo: {
                cachorras: document.querySelector('input[data-filho="lolo"][data-tarefa="cachorras"]').checked,
                duolingo: document.querySelector('input[data-filho="lolo"][data-tarefa="duolingo"]').checked
            },
            maymay: {
                cachorras: document.querySelector('input[data-filho="maymay"][data-tarefa="cachorras"]').checked,
                duolingo: document.querySelector('input[data-filho="maymay"][data-tarefa="duolingo"]').checked
            }
        };
        historico[dataSelecionada] = estadoAtual;
        localStorage.setItem('historicoMesada', JSON.stringify(historico));

        // Calcula a mesada do dia exibido
        if (estadoAtual.lolo.cachorras) tarefasLolo++;
        if (estadoAtual.lolo.duolingo) tarefasLolo++;
        if (estadoAtual.maymay.cachorras) tarefasMayMay++;
        if (estadoAtual.maymay.duolingo) tarefasMayMay++;

        mesadaLoloSpan.textContent = formatarDinheiro(tarefasLolo * valorPorTarefa);
        mesadaMayMaySpan.textContent = formatarDinheiro(tarefasMayMay * valorPorTarefa);
        
        // Atualiza o histórico e os totais mensais
        renderizarHistorico();
    }

    // Função para renderizar o estado dos checkboxes com base em uma data
    function renderizarEstadoDoDia(data) {
        dataInput.value = data;
        const estadoDoDia = historico[data];
        
        if (estadoDoDia) {
            document.querySelector('input[data-filho="lolo"][data-tarefa="cachorras"]').checked = estadoDoDia.lolo.cachorras;
            document.querySelector('input[data-filho="lolo"][data-tarefa="duolingo"]').checked = estadoDoDia.lolo.duolingo;
            document.querySelector('input[data-filho="maymay"][data-tarefa="cachorras"]').checked = estadoDoDia.maymay.cachorras;
            document.querySelector('input[data-filho="maymay"][data-tarefa="duolingo"]').checked = estadoDoDia.maymay.duolingo;
        } else {
            checkboxes.forEach(cb => cb.checked = false);
        }
        
        atualizarTudo();
    }
    
    // Função para renderizar o histórico e os totais mensais
    function renderizarHistorico() {
        listaHistorico.innerHTML = '';
        let totalAcumuladoLoloNoMes = 0;
        let totalAcumuladoMayMayNoMes = 0;
        const [anoMesSelecionado] = mesSelector.value.split(' ');
        
        const datasOrdenadas = Object.keys(historico).sort((a, b) => new Date(b) - new Date(a));

        datasOrdenadas.forEach(data => {
            const [ano, mes] = data.split('-');
            const estado = historico[data];
            const dataAnoMes = `${ano}-${mes}`;

            let tarefasLolo = 0;
            let tarefasMayMay = 0;

            if (estado.lolo.cachorras) tarefasLolo++;
            if (estado.lolo.duolingo) tarefasLolo++;
            if (estado.maymay.cachorras) tarefasMayMay++;
            if (estado.maymay.duolingo) tarefasMayMay++;
            
            if (dataAnoMes === anoMesSelecionado) {
                totalAcumuladoLoloNoMes += tarefasLolo * valorPorTarefa;
                totalAcumuladoMayMayNoMes += tarefasMayMay * valorPorTarefa;
            }

            const totalLolo = tarefasLolo * valorPorTarefa;
            const totalMayMay = tarefasMayMay * valorPorTarefa;

            const li = document.createElement('li');
            li.innerHTML = `
                <span class="date">${data}</span>
                <span>Lolo: ${formatarDinheiro(totalLolo)} | MayMay: ${formatarDinheiro(totalMayMay)}</span>
            `;
            li.addEventListener('click', () => renderizarEstadoDoDia(data));
            listaHistorico.appendChild(li);
        });

        totalLoloMesSpan.textContent = formatarDinheiro(totalAcumuladoLoloNoMes);
        totalMayMayMesSpan.textContent = formatarDinheiro(totalAcumuladoMayMayNoMes);
    }
    
    // Função para preencher o seletor de meses
    function preencherMeses() {
        const meses = new Set();
        for (const data in historico) {
            const [ano, mes] = data.split('-');
            meses.add(`${ano}-${mes}`);
        }
        
        const mesesOrdenados = Array.from(meses).sort((a, b) => new Date(b) - new Date(a));
        
        mesSelector.innerHTML = '';
        mesesOrdenados.forEach(mesAno => {
            const option = document.createElement('option');
            option.value = mesAno;
            option.textContent = mesAno;
            mesSelector.appendChild(option);
        });
        
        const [anoAtual, mesAtual] = getTodayDate().split('-');
        mesSelector.value = `${anoAtual}-${mesAtual}`;
    }

    // Adiciona eventos
    dataInput.addEventListener('change', (event) => {
        renderizarEstadoDoDia(event.target.value);
    });

    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', atualizarTudo);
    });
    
    mesSelector.addEventListener('change', atualizarTudo);

    // Inicialização da aplicação
    preencherMeses();
    renderizarEstadoDoDia(getTodayDate());
});