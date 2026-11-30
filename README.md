# Gerador de Proposta de Honorários · Marchetti & Miranda

Site estático: preencha o nome do cliente, escolha o serviço, confira a descrição, o valor e a forma de pagamento, e clique em **Gerar PDF**.
Nada é salvo nem enviado a servidor: tudo roda no navegador.

## Como mudar os serviços
Todos os serviços, descrições e honorários padrão ficam em `servicos.js`. Edite lá e publique.

- Linha em branco na descrição = novo parágrafo; linha começando com `- ` = tópico.
- `{pelo_contratante}`, `{ao_contratante}`, `{do_contratante}` e `{o_contratante}` mudam sozinhos conforme a saudação (Prezada / Prezado / Prezados).

## Arquivos
- `index.html`, `style.css`, `app.js`: o site
- `assets/`: fundos das páginas, tirados da proposta original
- `vendor/`: html2canvas e jsPDF (geram o PDF no navegador)
