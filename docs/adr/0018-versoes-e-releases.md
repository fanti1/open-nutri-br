# ADR 0018 — Versões e releases (dezembro de 2026)

## Status
Implementado.

## Contexto
A versão 1.0.0 foi anunciada no CHANGELOG, mas nenhuma tag foi enviada: não havia release nem
APK, e o README mostrava "no releases found". Ao preparar a 1.1.0 apareceram outras lacunas:

- o `app.json` não tinha `versionCode`, então todo APK sairia com o número interno 1;
- subir a versão exigia editar seis arquivos à mão, e o CITATION e o package-lock não eram conferidos;
- o workflow publicava o APK sem olhar para ele, no mesmo job que roda o código das dependências;
- uma tag enviada sem a chave cadastrada só falhava depois de todos os testes;
- um relato de problema não dizia de qual commit era o app.

## Decisões
- **Um número, e o resto sai dele.** `versionCode` e `buildNumber` são calculados
  (1.2.3 → 10203), crescem sempre e dispensam contador. O EAS usa a mesma fonte
  (`appVersionSource: local`).
- **Um comando** (`npm run release:prepare -- 1.2.0`) atualiza todos os arquivos ou nenhum. Um
  teste falha se algum deles divergir.
- **CHANGELOG com links de comparação** entre versões, também nas notas da release.
- **O APK é conferido depois de pronto** (`verify-apk.mjs`): identificador, versão, `versionCode`,
  backup automático desligado, não depurável e, na release, o certificado de assinatura, cuja
  impressão digital fica no repositório. Um APK com outra chave não atualiza o anterior.
- **Publicar é um job à parte**, o único com permissão de escrita. O build não a tem.
- **Atestado de origem** do GitHub em cada APK: qualquer pessoa confere que ele foi compilado do
  código da tag (`gh attestation verify`).
- **Sem cache do Gradle** no build da release: alguns minutos a mais, em troca de um APK que
  depende só do código da tag.
- **Commit do build** em "Sobre" e no relato de problemas.
- O app continua sem acessar a rede, então não avisa sozinho de versão nova: "Sobre" tem um
  link para a página de versões.
- **A 1.0.0 não ganha tag retroativa.** Ela tinha os problemas corrigidos nas ADRs 0016 e 0017, e
  publicar um APK dela agora seria pior que não ter. O CHANGELOG diz que ela saiu só como código.
