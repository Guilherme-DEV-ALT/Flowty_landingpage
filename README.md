# Flowty | Clínica veterinária e petshop

**Interface web para apresentar serviços e demonstrar um fluxo de agendamento.**

Projeto de front-end com HTML, CSS e JavaScript, desenvolvido para praticar estruturação de páginas, design responsivo e interação com o usuário.

## O que o projeto demonstra

- Organização de serviços veterinários, banho e tosa, petshop e farmácia.
- Navegação por seções e menu para dispositivos móveis.
- Modais de serviços e seleção de itens com cálculo do total.
- Simulação de agendamento com unidade, data, horário e validações.
- Alternância de unidades no mapa e notificações de orientação.

> O agendamento é uma simulação no navegador. Não há backend, persistência de reservas ou integração com uma agenda real. O calendário usa dados demonstrativos de maio de 2026; contatos e links de WhatsApp incluem valores de exemplo.

## Tecnologias

| Tecnologia | Uso |
|---|---|
| HTML | Estrutura da página, seções e formulários |
| CSS | Layout, cores, responsividade e estados visuais |
| JavaScript | Manipulação do DOM, modais, calendário e carrinho de serviços |
| Font Awesome | Ícones carregados externamente |
| Google Maps | Mapas incorporados das unidades |

## Executar localmente

```bash
git clone https://github.com/Guilherme-DEV-ALT/Flowty_landingpage.git
cd Flowty_landingpage
python -m http.server 8000
```

Com Python instalado, abra **http://localhost:8000**. Alternativamente, abra `index.html` diretamente ou use a extensão Live Server do VS Code.

Não é necessário instalar pacotes. Ícones, mapas e outros recursos externos dependem de acesso à internet.

## Arquivos principais

| Arquivo ou pasta | Responsabilidade |
|---|---|
| [index.html](index.html) | Conteúdo, navegação e componentes da interface |
| [style.css](style.css) | Estilos e layout |
| [script.js](script.js) | Interações e simulação de agendamento |
| [images/](images/) | Logotipo e imagens utilizadas |
| [COMENTARIOS_DETALHADOS.md](COMENTARIOS_DETALHADOS.md) | Material didático de apoio ao código |

## Roteiro para explorar a interface

1. Navegue pelas seções e alterne as unidades do mapa.
2. Escolha uma unidade no agendamento.
3. Selecione uma data disponível e um horário.
4. Adicione serviços e confira o total.
5. Abra o resumo de confirmação e encerre a simulação.

## Decisões de implementação

O uso de JavaScript sem framework permite praticar eventos e atualização do DOM diretamente. A separação entre HTML, CSS e JavaScript facilita localizar a estrutura, o estilo e o comportamento da página.

O estado da simulação fica em memória durante a sessão. Para uso real, a disponibilidade e a confirmação precisariam ser validadas e armazenadas por um servidor.

## Melhorias planejadas

- [ ] Substituir datas fixas por um calendário dinâmico.
- [ ] Revisar navegação por teclado e acessibilidade dos modais.
- [ ] Configurar contatos e links definitivos.
- [ ] Integrar uma API para disponibilidade e registro de reservas.
- [ ] Adicionar verificação automatizada do fluxo de agendamento.

## Contexto

Projeto educacional de portfólio de [Guilherme Souza](https://github.com/Guilherme-DEV-ALT), estudante de Análise e Desenvolvimento de Sistemas.
