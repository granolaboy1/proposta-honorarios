# Gerador de Proposta de Honorários · Marchetti & Miranda

Site estático: preencha o nome do cliente, escolha o serviço, confira a descrição, o valor e a forma de pagamento, e clique em **Gerar PDF**.
Nada é salvo nem enviado a servidor: tudo roda no navegador.

## Como mudar os serviços
Todos os serviços, descrições e honorários padrão ficam em `servicos.js`. Edite lá e publique.

- Linha em branco na descrição = novo parágrafo; linha começando com `- ` = tópico.
- `{pelo_contratante}`, `{ao_contratante}`, `{do_contratante}` e `{o_contratante}` mudam sozinhos conforme a saudação (Prezada / Prezado / Prezados).

## Arquivos
- `index.html`, `style.css`, `app.js`: o site
- `assets/modelo.pdf`: modelo sem dados do cliente. Preserva os textos, as fontes incorporadas e as fotografias da proposta original.
- `assets/tipografia.js`: mapa dos caracteres presentes nos subconjuntos das fontes do modelo.
- `vendor/pdf-lib.min.js`: gera o PDF diretamente, sem converter páginas em imagens. A prévia exibe o próprio PDF.
