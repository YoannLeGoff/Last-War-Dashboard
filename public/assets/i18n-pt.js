/* Português (Brasil). Chargé après i18n.js et i18n-app.js. Les termes du jeu (VS, VIP, MVP, Desert Storm, R4/R5) restent en anglais comme dans les autres langues. */
LANGS.push(["pt","Português","pt-BR"]);
I18N.pt = {
title_default:"QG da Aliança", subtitle:"Trens · VIP · Resultados VS · Desert Storm",
tab_trains:"🚂 Designações", tab_results:"📊 Resultados", tab_ds:"⚔️ Desert Storm", tab_members:"👥 Membros", tab_settings:"⚙️ Configurações",
role_admin:"R4 / R5 — edição", role_member:"Membro", role_ro:"Somente leitura", lang_label:"Idioma",
loading:"Carregando…", loading_data:"Carregando os dados da aliança…",
stale:"Os dados ainda não estão acessíveis — o que você vê pode estar incompleto ou desatualizado.",
err_signin:"Entre para acessar os dados da aliança.", err_unavail:"Os dados da aliança estão temporariamente indisponíveis.",
w_denied:"Gravação recusada: é preciso acesso de Editor (R4/R5).", w_quota:"Armazenamento cheio: exclua eventos antigos.", w_err:"Erro ao salvar, tente novamente.",
cancel:"Cancelar", confirm:"Confirmar", copy:"Copiar", copied:"Copiado para a área de transferência ✔", copy_blocked:"Cópia bloqueada: selecione o texto e copie.",
deleted:"(excluído)", banned_opt:" (meta não atingida)", week_label:"Semana de {a} a {b}", this_week:"Esta semana",
no_members_admin:"Nenhum membro ainda. Comece por <b>⚙️ Configuração › Membros</b> (adição em massa disponível).",
no_members_ro:"Nenhum membro ainda. Os R4/R5 precisam cadastrar a lista de membros primeiro.",
tr_title:"🚂 Escala dos trens", tr_gen:"⚡ Gerar a partir do ranking VS da semana passada",
tr_ranked:"{n} membros no ranking da semana passada", tr_noresults:"Nenhum resultado VS lançado na semana passada",
tr_rule_cond:"Condutores = top 7", tr_rule_norepeat:" (sem repetir os condutores da semana passada)",
tr_rule_vip_next:"VIP = posições seguintes", tr_rule_vip_rot:"VIP = rodízio dos menos atendidos",
today:"Hoje", conductor:"Condutor", vip_seat:"Assento VIP", note:"Observação", note_ph:"ex.: parte às 20h", not_reached:"meta não atingida",
ex_title:"⛔ Impedidos de ser condutor / VIP esta semana",
ex_rule:"Regra: atingir pelo menos {pct} % das metas da semana passada — {crit}.",
ex_crit_vs:"{min} de VS por dia, de segunda a sexta", ex_crit_don:"{target} de doações na semana",
and:"e", ex_none_def:"nenhuma meta definida", ex_no_don_target:" Nenhuma meta de doação definida: defina-a nas Configurações.",
ex_inactive:"Nenhum resultado lançado na semana passada ainda: a regra se aplica assim que forem lançados.",
ex_no_don_data:"Nenhuma doação lançada na semana passada: só o critério VS se aplica.",
ex_all_ok:"Todos atingiram as metas na semana passada 👏", why_vs:"VS {p} %", why_don:"doações {p} %",
msg_title:"✉️ Mensagem para a aliança", msg_lang:"Idioma da mensagem",
fair_title:"Equidade: vezes como condutor / VIP nas últimas 8 semanas", member:"Membro",
tm_head:"🚂 TRENS DA ALIANÇA — {week}", tm_line:"{day} — Condutor: {c} · VIP: {v}", tbd:"A definir",
tm_basis:"Definido pelo ranking VS da semana passada.",
tm_rule:"Lembrete: é preciso pelo menos {pct} % da meta semanal de VS{don} para ser condutor ou VIP na semana seguinte.",
tm_rule_don:" e da meta de doações", tm_thanks:"Obrigado a todos pelo esforço! 💪",
gen_nores:"Nenhum resultado VS da semana passada: lance-os em “Resultados VS”.",
gen_replace:"Substituir a escala já lançada para esta semana?", gen_ok:"Escala gerada ✔", gen_ok_ex:" ({n} impedidos por metas não atingidas)",
k_total_vs:"Total VS da aliança", k_don:"Doações da semana", k_filled:"Membros com pontuação", k_mvp:"MVP da semana", k_under:"Dias abaixo da meta",
res_title:"📊 Pontos VS (Duelo de Alianças)",
res_help_admin:"Lance os pontos por dia: “7.2M”, “7.2” (= milhões), “850k” ou “7200000” são aceitos. ",
res_help:"Só contam as pontuações de <b>segunda a sexta</b>. Meta diária: <b>{min}</b> (células vermelhas = abaixo da meta). % VS = média dos 5 dias, cada dia limitado a 100 %. Doações: informe o <b>total semanal</b> de cada jogador{don}.",
res_don_obj:" (meta {v})", res_don_none:" — defina a meta nas Configurações", no_member:"Nenhum membro.",
th_total_vs:"Total VS", th_pct_vs:"% VS", th_don:"Doações", th_pct_don:"% doações",
imp_title:"📋 Importação rápida (um dia de VS ou doações)",
imp_help:"Cole uma linha por jogador: <code>Nome 7.2M</code> (tab ou espaço antes da pontuação; uma posição no início é ignorada). Prático para copiar o ranking do jogo.",
imp_day:"Dia", imp_don_opt:"💰 Doações da semana (total)", import:"Importar", imp_done:"{n} pontuação(ões) importada(s).",
imp_unknown:" Desconhecidos: {list} — adicione-os em Membros e importe de novo.",
k_active:"Membros ativos", k_r45:"R4 / R5", k_power:"Poder total", mem_title:"👥 Membros", mem_empty:"Nenhum membro ainda.",
th_name:"Nome", th_rank:"Cargo", th_power:"Poder", th_active:"Ativo", th_note:"Observação", th_vs_prev:"VS sem. pass.", delete:"Excluir",
mem_hint:"Desmarcar “Ativo” tira o jogador das escalas sem perder o histórico.",
add_title:"➕ Adicionar membros",
add_help:"Um jogador por linha: <code>Nome</code>, ou <code>Nome ; R4 ; 120M</code> (cargo e poder opcionais).",
add:"Adicionar", add_done:"{n} membro(s) adicionado(s)", add_none:"Nada a adicionar (duplicados ou vazio).",
del_confirm:"Excluir {name}? Desmarcar “Ativo” mantém o histórico.",
ds_new:"+ Novo evento", ds_create_hint:"Crie o próximo Desert Storm com a data.", ds_none:"Nenhum Desert Storm agendado ainda.",
slot_team:"Horário da equipe {t}", opp_team:"Adversário da equipe {t}", ds_delete:"Excluir evento",
my_title:"📝 Minha inscrição", i_am:"Eu sou", my_note_ph:"Comentário (disponibilidade, horário…)", save:"Salvar",
my_status:"Inscrição: <b>{pref}</b> —", st_txt_pending:"aguardando aprovação de um R4", st_txt_ok:"aprovada por um R4 ✔", st_txt_no:"recusada por um R4",
my_change:"Mudar sua escolha a envia de novo para aprovação.",
chip_pending:"⏳ pendente", chip_ok:"✔ aprovada", chip_no:"✕ recusada",
rv_title:"⏳ Inscrições a aprovar", rv_all:"✔ Aprovar todas", rv_none:"Nenhum pedido pendente.", validate:"✔ Aprovar", refuse:"✕ Recusar",
su_title:"📝 Inscrições", su_counts:"A: {a} · B: {b} · A ou B: {ab} · Ausente: {x} · Pendentes: {p} · Sem resposta: {n}",
su_help:"Só as inscrições <b>aprovadas</b> contam para montar as equipes. Uma escolha feita aqui por um R4/R5 é aprovada automaticamente.",
th_avail:"Disponibilidade", th_remark:"Comentário", pref_AB:"A ou B", pref_X:"Ausente",
comp_title:"🧩 Formação das equipes", auto_dispatch:"⚡ Dividir automaticamente", auto_zones:"📍 Atribuir prédios",
comp_help_admin:"A divisão automática segue as preferências A/B, equilibra o poder e preenche {m} titulares + {s} reservas por equipe, por poder decrescente.",
comp_help_ro:"Formação definida pelos R4/R5.", pool_title:"Aguardando equipe ({n})", team:"Equipe {t}",
tit_short:"tit.", sub_short:"res.", main_power:"Poder dos titulares:", mains:"Titulares", subs:"Reservas", post_ph:"Posto…",
to_main:"↑ Titular", to_sub:"↓ Reserva", role_tt:"Titular / reserva", swap_tt:"Trocar de equipe", remove_tt:"Remover",
strat_title:"🗺️ Estratégia", team_posts:"Equipe {t} — postos", nobody:"ninguém", no_post:"Sem posto",
plan_ph:"Objetivos, alvos, instruções…", result:"Resultado", result_ph:"ex.: Vitória 12.400 – 9.800",
ann_title:"✉️ Anúncio do Desert Storm", dm_team:"EQUIPE {t}", dm_tbd:"Formação em breve", dm_subs:"Reservas",
dm_end:"Estejam online 10 min antes do início, equipes prontas. Boa batalha! 🔥",
disp_none:"Nenhuma inscrição aprovada disponível.",
disp_confirm:"Refazer toda a formação? As atribuições e postos atuais serão substituídos.",
disp_done:"Formação: A {a} · B {b}", zones_none:"Nenhum titular para posicionar.", zones_done:"Postos atribuídos pela prioridade dos prédios ✔",
ds_choose_date:"Escolha uma data.", ds_del_confirm:"Excluir este Desert Storm e toda a sua formação?",
rv_ok:"{n} inscrição(ões) aprovada(s) ✔", rv_no:"Inscrição recusada", pick_name:"Escolha seu nome.", pick_pref:"Escolha A, B, A ou B, ou Ausente.",
signup_saved:"Inscrição salva ✔", saved_settings:"Configurações salvas ✔", set_ro:"As configurações só podem ser alteradas pelos R4/R5.",
set_general:"🏳️ Geral", set_name:"Nome da aliança", set_tag:"Tag", set_vs:"📊 Resultados VS",
set_vsmin:"Meta diária de VS por jogador (segunda → sexta)",
set_vsmin_help:"Só contam as pontuações de segunda a sexta. Cada dia vale no máximo 100 % da meta: passar dela num dia não compensa outro dia. Exemplos: “7.2M”, “7.2”.",
set_don:"Meta semanal de doações por jogador", set_don_help:"Vazio ou 0 = as doações aparecem mas não contam na regra de elegibilidade.",
set_trains:"🚂 Trens & VIP", set_vipmode:"Distribuição dos assentos VIP",
vip_next:"Posições 8 a 14 do ranking VS da semana passada", vip_rot:"Rodízio: quem foi VIP menos vezes primeiro",
set_cond:"Condutores", set_avoid:"Não repetir os condutores da semana passada",
set_cond_help:"Os condutores são o top 7 do ranking VS da semana passada.",
set_elig:"Elegibilidade: % mínimo das metas (VS e doações) atingido na semana passada",
set_elig_help:"Limites: VS = {pct} % de {min} por dia em média, de segunda a sexta (dias limitados a 100 %){don}. Os dois precisam ser cumpridos. 0 = regra desativada.",
set_elig_don:" · doações <b>{d}</b> na semana (meta {dt})", set_elig_nodon:" · doações: nenhuma meta definida",
set_ds:"⚔️ Desert Storm", set_main:"Titulares por equipe", set_subs:"Reservas por equipe",
set_bld:"Prédios / postos — um por linha, <code>Nome ; jogadores</code>. Ordem = prioridade do posicionamento automático (os mais fortes nos primeiros).",
set_ph:"Fases do plano de batalha — uma por linha", set_save_lists:"Salvar prédios e fases",
set_access:"🔐 Acesso",
set_access_txt:"Cada membro tem a própria conta, criada a partir de um <b>link de convite</b> (aba Membros, coluna Conta):<br>• <b>Dono</b>: tudo, inclusive os cargos;<br>• <b>R4 / R5</b> (oficial): lançamentos, validações, configuração, convites;<br>• <b>Membro</b>: consulta, “Minha semana” e inscrição no Desert Storm.<br>Senha esquecida: um R4/R5 gera um novo link na mesma coluna.",
default_name:"Minha aliança",
cap_note:"Cada dia conta no máximo 100 %: {dbl} num dia e 0 no seguinte = 50 % nesses dois dias.",
book_title:"📖 Livro da aliança",
book_help:"Até 3 nomes por categoria e por dia (1º, 2º, 3º). A categoria Doação não aparece todo dia: deixe-a vazia nesses dias.",
cat_mvp:"MVP", cat_don:"Doação", cat_ex:"Campeões de exercício", cat_grind:"Rei do grind (stamina gasta)",
book_tally:"🏅 Destaques da semana", book_tally_help:"Número de menções no livro da aliança, somando todas as categorias e dias.",
book_none:"Nada lançado esta semana.", th_total:"Total", book_dup:"Este jogador já está nesta categoria neste dia.",
tab_week:"🗓️ Visão geral", rm_title:"🗓️ Roteiro da semana",
rm_flow:"Os resultados lançados esta semana definem os trens e VIPs da semana seguinte ({next}).",
rm_step_vs:"Pontos VS (seg → sex)", rm_step_don:"Doações da semana", rm_step_book:"Livro da aliança (7 dias)", rm_step_trains:"Trens da próxima semana",
rm_enter:"Lançar", rm_open:"Abrir", rm_gen_next:"⚡ Gerar", rm_days_title:"📅 Dia a dia", rm_vs_count:"VS: {n}/{t}", rm_no_vs:"Nenhum VS contado",
rm_book_ok:"Livro ✔", rm_book_todo:"Livro a preencher", rm_prep_title:"🔮 Preparando a próxima semana ({next})",
rm_prep_help:"Projeção ao vivo a partir dos resultados já lançados (VS dos dias lançados): muda até sexta.",
rm_top7:"Condutores prováveis (top 7)", rm_risk:"Abaixo de {pct} % até agora", rm_risk_none:"Ninguém até agora 👏",
rm_trains_done:"{n}/7 dias atribuídos", rm_todo:"a lançar",
ann_week_title:"📣 Anúncios da semana", ann_ph:"Novo anúncio (reunião, instrução, lembrete…)", ann_imp:"Importante", ann_add:"Publicar",
ann_none:"Nenhum anúncio esta semana.", ann_all_week:"A semana toda", ann_del_confirm:"Excluir este anúncio?", ann_empty:"Escreva o texto do anúncio.",
k_ex:"Ex-membros", ex_note_ph:"Por quê? (saiu, expulso, outra aliança, data…)",
ex_hint:"Cargo EX = ex-membro: fora dos trens, do VS e do Desert Storm, histórico mantido. Escreva o motivo na observação. Filtre por “ex” para encontrá-los.",
ex_toast:"Membro marcado como EX: adicione o motivo na observação.",
tab_fc:"🔮 Próxima semana", wb_prev:"Semana anterior", wb_nextbtn:"Próxima semana", wb_cur:"Semana atual", wb_past:"Semana passada",
wb_next:"Semana que vem", wb_week:"semana {n}", wb_back:"Voltar à semana",
fc_title:"🔮 Previsão — semana {next}", fc_help:"Calculada com os resultados da semana {cur}: trens, VIPs e exclusões da próxima semana.",
fc_partial:"Projeção: {n}/{t} dias de VS lançados", fc_final:"Semana de VS completa: escala definitiva",
fc_projected:"Escala projetada", fc_validated:"Escala validada", fc_validate:"✔ Validar esta escala", fc_regen:"⚡ Gerar de novo", fc_see:"Ver / ajustar",
fc_warn:"Lançamentos incompletos: esta escala ainda pode mudar. A validação fica disponível quando o VS de segunda a sexta estiver lançado.",
fc_teaser:"Trens, VIPs e exclusões da próxima semana, calculados ao vivo.", fc_open:"Ver a previsão →",
lbl_don:"Doações", rule_vs:"VS {req} % de {min}/dia", rule_don:"doações {req} % de {dt}/semana",
rule_line:"Meta: {parts} = {total} pontos exigidos (cada critério limitado a 100 %, o excedente compensa o outro; mínimos VS {fv} %, doações {fd} %).",
ov_under:"Abaixo das metas", ex_basis:"com base na semana {w}", tm_rule2:"📐 {rule}", rq_under:"Abaixo de {pct} %", rq_ok:"Meta atingida (≥ {pct} %)",
obj_title:"Metas da semana",
obj_help:"Regra usada em todo lugar (visão geral, exclusões de trem/VIP, previsão, mensagem). Um critério só conta depois que seus dados são lançados.",
obj_crit:"Critério", obj_target:"Meta", obj_req:"% exigido", obj_floor:"Mínimo", obj_vs_hint:"(seg → sex, dias limitados)", obj_don_hint:"(total semanal)",
obj_day:"dia", obj_week:"semana", obj_example:"Exemplo de compensação: VS {vs} % + doações {d} % também passa.",
obj_see:"As metas e o limite de exclusão são definidos em ⚙️ Configuração › VS & doações.",
who_title:"Quem sou eu?", who_help:"Escolha seu nome no jogo: a ferramenta destacará seus resultados, seus dias de condutor/VIP e seu posto no Desert Storm.",
who_search:"Buscar meu nome", who_skip:"Depois", who_unlink:"Não estou na lista", who_none:"Quem sou eu?",
who_note:"O vínculo é salvo na sua conta claude.ai se o seu acesso permitir, senão neste navegador. Ele não dá nenhum direito extra.",
me_title:"Minha semana — {name}", me_nodata:"Ainda sem resultados", me_below:"Abaixo das metas", me_ok:"Metas atingidas", me_days:"dias",
me_score:"Pontuação", me_this:"Meus trens esta semana:", me_next:"Próxima semana:", me_none:"nenhum",
lk_title:"Conta(s) claude.ai vinculada(s) a este nome", lk_unlink:"Desvincular esta conta", lk_confirm:"Desvincular esta conta claude.ai deste nome?",
lk_hint:"🔗 = nome vinculado a uma conta claude.ai ({n} vínculo(s) salvo(s)). Leitores só podem vincular localmente, no navegador.",
ov_drivers:"Condutores & VIP dia a dia", ov_under_title:"Abaixo das metas ({pct} %)", ov_basis:"Calculado com:",
ov_basis_vs:"VS dos dias lançados ({days}), cada dia limitado a 100 %", ov_basis_don:"doações da semana", ov_no_don:"doações não lançadas: não contam",
ov_nodata:"Nenhum resultado lançado nesta semana ainda: a lista aparece com o primeiro lançamento.",
cfg_title:"Configuração", cfg_only:"visível apenas para o dono e os R4/R5 (Editores)", cfg_members:"👥 Membros",
cfg_alliance:"🏳️ Aliança & acesso", cfg_vs:"📊 VS & doações", cfg_trains:"🚂 Trens & VIP", cfg_ds:"⚔️ Desert Storm",
rq_all:"Todos", rq_zero:"Pelo menos um dia abaixo da meta", rq_missing:"Pelo menos um dia não lançado", rq_r45:"R4 / R5", rq_reset:"Limpar",
mem_filter_ph:"🔍 Filtrar (nome, cargo, observação…)", mem_no_match:"Nenhum membro corresponde ao filtro.",
gen_allbanned:"Todos os jogadores do ranking estão abaixo do limite: termine os lançamentos da semana primeiro (VS seg → sex, doações).",
week_mvp:"🏆 MVP da semana (definido pelo jogo)",
login_title:"Entrar", login_user:"Usuário", login_pass:"Senha", login_btn:"Entrar", logout:"Sair",
login_help:"Ainda não tem conta? Peça um link de convite a um R4/R5.",
role_owner:"Dono", role_officer:"R4 / R5 — edição",
inv_title:"Criar minha conta", inv_title_reset:"Nova senha", inv_member:"Nome no jogo", inv_pass2:"Confirmar a senha", inv_btn:"Confirmar", pw_show:"Mostrar a senha", pw_hide:"Ocultar a senha",
inv_help:"Pelo menos 8 caracteres. Este link só funciona uma vez.", inv_login_help:"3 a 40 caracteres: letras, números, espaço, . _ -",
err_pass_match:"As senhas não coincidem.", err_login:"Usuário ou senha incorretos.", err_too_many:"Tentativas demais. Tente de novo em 15 minutos.",
err_auth:"Sessão expirada: entre novamente.", err_csrf:"Sessão expirada: recarregue a página.",
err_invite:"Link de convite inválido, já usado ou expirado. Peça um novo a um R4/R5.",
err_password:"Senha: pelo menos 8 caracteres.", err_login_format:"Usuário: 3 a 40 caracteres (letras, números, espaço, . _ -).",
err_login_taken:"Este nome de usuário já está em uso.",
ds_absent:"Ausente", ds_absent_tt:"Não compareceu ao evento (visível só para R4/R5)", ds_absent_n:"{n} ausente(s)", att_title:"Presença Desert Storm · últimas {w} semanas", att_sum:"{e} evento(s)", att_sum_abs:"{n} jogador(es) com ausência", att_none:"Nenhum Desert Storm passado no período.", att_legend:"1 = escalado e compareceu · 0 = escalado mas não compareceu · vazio = não escalado (não inscrito ou não selecionado). Janela móvel: sempre as últimas 5 semanas.", att_col_abs:"Ausências", att_abs_short:"{n} aus.", att_abs_tt:"{n} ausência(s) nas últimas {w} semanas", err_banned:"Este membro ficou abaixo da meta na semana passada e não pode ser escolhido.", opt_is_vip:" (VIP {d})", opt_is_cond:" (condutor {d})", also_cond:"Também condutor {d}", also_vip:"Também VIP {d}", cond_and_vip:"Condutor e VIP", err_cond_vip:"Esta pessoa já é condutor ou VIP nesta semana e não pode ter os dois papéis.",
err_vs_incomplete:"O VS desta semana não está completo (5 dias): não é possível validar.",
err_unknown_member:"Membro não encontrado.", err_not_found:"Item não encontrado (excluído?).", err_bad_request:"Requisição inválida.",
err_no_member:"Sua conta não está vinculada a um nome no jogo.", err_name_taken:"Este nome já existe.",
err_not_installed:"Aplicação não instalada: abra install.php.", err_network:"Servidor inacessível. Verifique sua conexão.",
th_account:"Conta", acc_invite:"Convidar", acc_reset:"Novo link", acc_pending:"Convite pendente", acc_last:"Último acesso: {d}",
acc_link:"Link para enviar a {name} (válido por 7 dias, uso único):", acc_delete:"Excluir a conta",
acc_del_confirm:"Excluir a conta de acesso de {name}? (o membro e o histórico são mantidos)",
acc_role_member:"Membro", acc_role_officer:"R4/R5", acc_new_role:"Cargo da conta convidada",
acc_hint:"🔑 = conta ativa · ✉️ = convite pendente. Só o dono pode promover ou rebaixar um R4/R5.",
my_member:"Inscrito como", fc_server:"Validação salva no servidor.",
export_btn:"💾 Exportar JSON", export_help:"Backup completo no formato do seed."
};
// Bâtiments et phases par défaut
Object.entries({
 "Raffinerie de pétrole":"Refinaria de Petróleo", "Hôpital de campagne":"Hospital de Campanha", "Centre d'information":"Centro de Informações",
 "Hub scientifique":"Centro Científico", "Arsenal":"Arsenal", "Usine de mercenaires":"Fábrica de Mercenários",
 "Silo nucléaire (fin de partie)":"Silo Nuclear (fim de jogo)", "Phase 1 — Ouverture":"Fase 1 — Abertura",
 "Phase 2 — Milieu de partie":"Fase 2 — Meio de jogo", "Phase 3 — Fin de partie":"Fase 3 — Fim de jogo"
}).forEach(([k,v])=>{ if(BLD_T[k]) BLD_T[k].pt=v; });
// Publication du planning des trains
Object.assign(I18N.pt,{pub_btn:"Publicar",pub_on:"Publicado em {d}",pub_by:" por {u}",pub_off:"Não publicado: visível apenas para os R4/R5",pub_undo:"Retirar publicação",pub_undo_confirm:"Retirar a publicação? Os membros não verão mais os condutores e VIPs desta semana.",pub_hidden:"Os condutores e VIPs desta semana ainda não foram publicados pelos R4/R5.",pub_not_yet:"ainda não publicado",pub_done:"Escala publicada ✔: visível para todos os membros",pub_undone:"Publicação retirada",pub_reset:"Publique a escala novamente.",err_train_empty:"Nenhum condutor ou VIP para publicar."});
// Espace R4/R5, identité, annonces ciblées, groupes, notes internes
Object.assign(I18N.pt,{r45_title:"Área R4+",r45_only:"Lançamentos e gestão — só para R4/R5 e o dono",r45_back:"← Área da aliança",r45_identity:"🏳️ Identidade",r45_trains:"🚂 Trens",r45_results:"📊 Resultados",r45_members:"👥 Membros",r45_ann:"📣 Anúncios",r45_ds:"⚔️ Desert Storm",r45_rules:"⚙️ Regras",r45_manage:"Gerenciar",id_title:"🏳️ Identidade do site",id_subtitle:"Lema (abaixo do nome)",id_color:"Cor principal",id_color_reset:"Cor original",id_logo:"Logo",id_logo_pick:"Escolher imagem",id_logo_del:"Remover logo",id_logo_help:"Logo: PNG, JPG ou WebP, reduzido automaticamente para 256 px. Aparece também na página de login.",id_logo_ok:"Logo salvo ✔",err_logo:"Imagem recusada: apenas PNG, JPG ou WebP.",ann_new:"✍️ Novo anúncio",ann_list:"📋 Anúncios da semana",ann_sent:"Anúncio publicado ✔",aud_label:"Destinatários",aud_all:"Toda a aliança",aud_rank:"Cargos",aud_team:"Equipe do Desert Storm",aud_group:"Grupos",aud_members:"Membros escolhidos",aud_pick:"Escolha pelo menos um destinatário.",aud_personal:"🎯 Mensagem pessoal",aud_for:"Para: {list}",aud_no_ds:"Nenhum Desert Storm nesta semana nem na próxima.",aud_no_group:"Nenhum grupo: crie um abaixo.",aud_sel:"{n} selecionado(s)",err_ann_targets:"Destinatários inválidos.",grp_title:"👥 Grupos",grp_help:"Grupos livres para direcionar anúncios (ex.: Esquadrão noturno, Novatos).",grp_new_ph:"Nome do novo grupo",grp_add:"Criar",grp_del_confirm:"Excluir o grupo {name}? (os membros continuam na aliança)",grp_count:"{n} membro(s)",grp_members:"Membros",notes_btn:"Notas internas",notes_title:"Notas internas — {name}",notes_help:"visíveis apenas para os R4/R5 e o dono",notes_add_ph:"Nova nota…",notes_add:"Adicionar",notes_none:"Nenhuma nota.",notes_del_confirm:"Excluir esta nota?",notes_saved:"Nota adicionada ✔"});
// Application installable (PWA)
Object.assign(I18N.pt,{pwa_install:"Instalar app",pwa_ios:"Para instalar o app no iPhone ou iPad: toque no botão Compartilhar do Safari e depois em “Adicionar à Tela de Início”.",pwa_update:"Uma nova versão do site está disponível.",pwa_reload:"Recarregar",pwa_installed:"App instalado ✔"});
// Écrans de la charte MRC3 : Accueil, VS, Train, Desert Storm
Object.assign(I18N.pt,{nav_home:"Início",nav_vs:"VS",nav_train:"Trem",nav_ds:"Desert Storm",nav_main:"Navegação principal",hello:"Olá, {name}",home_nolink:"Sua conta ainda não está vinculada a um nome no jogo: peça a um R4/R5.",duty_title:"Sua missão no trem",duty_cond:"Você é o <b>condutor</b> em {day}",duty_vip:"Você tem o <b>assento VIP</b> em {day}",duty_next:"Próxima semana",duty_today:"Hoje",vs_today:"Meu VS de hoje",vs_week_me:"Minhas metas da semana",st_pending:"Pendente",st_done:"Atingido",st_below:"Abaixo da meta",vs_rule_hint:"Conta de segunda a sexta · limitado a 100 % por dia",train_week:"Trem da semana",train_today:"Hoje",train_see:"Ver a escala",score_week:"Minha pontuação semanal",score_sub:"VS + doações combinados",elig_yes:"Elegível para trem / VIP",elig_no:"Não elegível para trem / VIP",elig_this_ok:"Esta semana: você pode ser condutor ou VIP.",elig_this_no:"Esta semana: você não pode ser condutor ou VIP (metas da semana passada não atingidas).",elig_next_ok:"Próxima semana: no caminho certo para continuar elegível.",elig_next_no:"Próxima semana: no ritmo atual, você não será elegível.",elig_next_none:"Próxima semana: ainda sem resultados nesta semana.",ds_signup_cta:"Inscrever-se no Desert Storm",ds_me_title:"Meu Desert Storm",ds_me_go:"Ver",ds_me_sub:"reserva",vs_title:"VS · Semana",vs_of:"de {min}",vs_day_hint:"Acima de 100 %, o excedente não passa para o dia seguinte.",vs_rank_title:"Ranking da aliança",vs_combined:"Pontuação combinada",vs_detail:"Tabela detalhada",train_title:"Trem",plan_title:"Escala da semana",ds_intro:"Escolha sua equipe. Depois um R4 aprova o pedido.",ds_step_team:"1 · Equipe",ds_step_note:"2 · Comentário (opcional)",ds_slot:"Horário {h}",ds_noslot:"Horário a definir",ds_ab_sub:"Onde a aliança precisar",ds_absent_sub:"Não vou participar",ds_send:"Enviar meu pedido",ds_update:"Atualizar meu pedido",trk_title:"Acompanhamento do pedido",trk_sent:"Pedido enviado",trk_review:"Aprovação por um R4",trk_conf:"Confirmado",trk_done:"Feito",trk_wait:"Pendente",trk_refused:"Recusado",trk_todo:"A seguir"});
// Desert Storm : rôle souhaité
Object.assign(I18N.pt,{ds_step_role:"2 · Função",ds_step_note3:"3 · Comentário (opcional)",ds_role_main:"Titular",ds_role_sub:"Reserva",pick_role:"Escolha titular ou reserva."});
// « Voir comme » et anciens membres
Object.assign(I18N.pt,{imp_start:"Ver como este membro",imp_banner:"Você está vendo o app como {name} · somente leitura",imp_stop:"Voltar à minha conta",err_impersonating:"Modo “ver como”: somente leitura, nada pode ser alterado.",ex_blocked:"Você não faz mais parte da nossa aliança. Fale conosco no jogo se precisar de mais informações."});
// Première semaine affichée
Object.assign(I18N.pt,{set_period:"Período",set_start:"Primeira semana exibida",set_start_help:"As semanas anteriores não aparecem em nenhum lugar nem são enviadas pelo servidor. Vazio = sem limite."});
// Suppression d'un commandant (propriétaire)
Object.assign(I18N.pt,{del_title:"Excluir um comandante",del_help:"Exclusão definitiva: o comandante, todo o seu histórico (VS, doações, trens, livro, Desert Storm, notas, grupos) e sua conta de acesso são apagados. Se alguém sair da aliança, prefira o cargo EX: o histórico é mantido.",del_pick:"Comandante a excluir",del_type:"Digite o nome {name} para confirmar",del_btn:"Excluir definitivamente",del_done:"{name} foi excluído.",del_mismatch:"O nome digitado não corresponde."});
// Dons collectés le dimanche, comptés dans la semaine précédente
Object.assign(I18N.pt,{don_collected:"coletadas em {d}",don_pending:"coleta em {d}",ov_don_pending:"doações coletadas em {d}: ainda não lançadas, não contam",don_sunday_hint:"As doações coletadas hoje contam para as metas da semana passada ({w}).",don_week_hint:"As doações desta semana serão coletadas em {d} e contarão para as metas desta semana.",don_goto:"Lançar as doações da semana passada"});
// Dons : 6e case d'objectif et date de mesure
Object.assign(I18N.pt,{don_week_title:"Minhas doações da semana",don_measured:"medido em {d}",don_rule_hint:"doações: {d} / semana",don_date_lbl:"Data da medição das doações",don_date_help:"As doações podem ser registradas várias vezes por semana (vale a última medição), até {d}, dia da coleta.",don_date_future:"Semana futura: ainda não é possível medir.",err_don_date:"Data de medição inválida (sem datas futuras).",err_don_week:"Esta data conta para outra semana ({w})."});
// Vote Desert Storm (clôture mercredi 20:00)
Object.assign(I18N.pt,{ds_decision:"Decisão",ds_role_lbl:"Função",ds_slot_lbl:"Horário",ds_post_lbl:"Posto",ds_vote_mine:"Meu voto",ds_wait_comp:"Votação encerrada: aguardando a formação das equipes.",ds_vote_until:"pode ser alterado até {d}",ds_vote_until_long:"Votação aberta até {d}. Depois, só os R4/R5 poderão alterar sua escolha.",ds_vote_change:"Alterar meu voto",ds_vote_none_open:"Você ainda não votou. Votação aberta até {d}.",ds_vote_none_closed:"Você não votou: não será considerado neste Desert Storm.",ds_vote_cta:"Votar no Desert Storm",ds_closed_lock:"Votação encerrada desde {d}: só os R4/R5 ainda podem alterar sua escolha.",ds_r4_open:"Votação dos membros aberta até {d}. Vocês podem alterar as escolhas a qualquer momento.",ds_r4_closed:"Votação dos membros encerrada desde {d}. Vocês ainda podem alterar as escolhas.",err_ds_closed:"A votação está encerrada: só os R4/R5 ainda podem alterar esta escolha.",set_ds_close:"Encerramento da votação",set_ds_close_help:"Dia e hora do encerramento, na semana do Desert Storm (fuso do servidor: {tz}).",ds_send:"Enviar meu voto",ds_update:"Alterar meu voto",trk_sent:"Voto registrado",ds_intro:"Vote na sua equipe e função. Depois um R4 aprova sua escolha."});
// Synthèse de la semaine
Object.assign(I18N.pt,{st_on_track:"No caminho certo",st_not_reached:"Não atingido"});
// Règle courte (carte « Mes objectifs de la semaine »)
Object.assign(I18N.pt,{rule_line_short:"Meta: {parts} = {total} pontos exigidos (cada critério limitado a 100 %)."});
// Synthèse : score combiné
Object.assign(I18N.pt,{score_line:"VS + doações combinados: {s}/{r}"});
// Menu « Objectifs » (ancien « VS »)
Object.assign(I18N.pt,{nav_vs:"Metas",vs_title:"Metas · Semana"});
if(BLD_T["Champs de puits de pétrole"]) BLD_T["Champs de puits de pétrole"].pt="Campos de Poços de Petróleo";
// Desert Storm : effets des bâtiments, règles, phases chronométrées
Object.assign(I18N.pt,{bfx_hosp:"Cura as tropas a cada 10 s — prioridade",bfx_refi:"Bom fluxo de pontos, aberta desde o início",bfx_info:"+10 % dos pontos de todos os prédios controlados",bfx_lab:"Reduz o tempo de recarga dos teleportes",bfx_arse:"+15 % de ataque, defesa e PV dos heróis",bfx_merc:"−15 % nos atributos dos heróis inimigos",bfx_silo:"Mais pontos por segundo — abre aos 10 min",bfx_well:"Pontos passivos — abrem aos 20 min",dsr_title:"Regras do Desert Storm",dsr_vote:"Votação de segunda a quarta 20:00; sem voto, sem participação na sexta.",dsr_match:"Pareamento na quinta com uma aliança de poder semelhante; batalha na sexta no horário da equipe.",dsr_points:"Mínimo de 10.000 pontos individuais para as recompensas individuais.",dsr_rewards:"Recompensas da aliança para todos os membros, mesmo sem participar; vence a aliança com mais pontos."});
if(BLD_T["Phase 1 — Ouverture (0–10 min)"]) BLD_T["Phase 1 — Ouverture (0–10 min)"].pt="Fase 1 — Abertura (0–10 min)";
if(BLD_T["Phase 2 — Silo nucléaire (10 min)"]) BLD_T["Phase 2 — Silo nucléaire (10 min)"].pt="Fase 2 — Silo Nuclear (10 min)";
if(BLD_T["Phase 3 — Puits de pétrole (20 min)"]) BLD_T["Phase 3 — Puits de pétrole (20 min)"].pt="Fase 3 — Poços de Petróleo (20 min)";
// Plan schématique de la carte Desert Storm, priorités par phase
Object.assign(I18N.pt,{map_title:"Mapa da batalha",map_us:"Nossa base",map_them:"Base inimiga",map_wells:"Pequenas estruturas espalhadas, poucos pontos — abrem aos 20 min",map_note:"Mapa esquemático, posições aproximadas (mapa simétrico: a base inimiga fica à direita). Baseado no guia de prédios do lastwarguide.net.",dsr_prio1:"Fase 1 (0–10 min): Centro Científico (mobilidade), Hospitais, Refinarias.",dsr_prio2:"Fase 2 (após 10 min): Silo Nuclear, Arsenal, Fábrica de Mercenários, Hospitais.",bfx_hosp:"Cura 15 unidades a cada 10 s por hospital — o mais importante",bfx_lab:"Acelera muito o deslocamento no mapa (recarga de realocação)",bfx_arse:"+15 % ataque, defesa e PV dos heróis — abre aos 10 min",bfx_merc:"−15 % ataque, defesa e PV dos heróis inimigos — abre aos 10 min"});
// Accueil : carte « Train du jour »
Object.assign(I18N.pt,{train_week:"Trem do dia",train_see:"Ver a escala da semana"});
// Import rapide : lignes non ajoutées
Object.assign(I18N.pt,{imp_fail_title:"{n} linha(s) não puderam ser adicionadas:",imp_line:"linha {n}",imp_why_unknown:"nome {name} não encontrado entre os membros",imp_why_format:"formato ilegível (esperado nome e depois pontuação)",imp_fail_help:"Elas ficaram no campo acima: corrija o nome (ou adicione o membro em Membros) e importe de novo."});
// Import rapide : formulaire de correction
Object.assign(I18N.pt,{imp_why_unknown_short:"nome não encontrado",imp_why_format_short:"formato ilegível",imp_value:"Valor",imp_suggest:"Você quis dizer:",imp_fix_all:"Salvar tudo",imp_fix_drop:"Ignorar estas linhas",imp_fix_help:"Corrija o nome (lista de membros sugerida) ou o valor e salve: a linha é adicionada ao mesmo dia. Se o jogador não existir, adicione-o primeiro em Membros.",imp_fix_empty:"Informe um nome e um valor."});
Object.assign(I18N.pt,{no_vs_result:"VS: nenhum resultado"});
// Objectifs : classement du jour et des dons
Object.assign(I18N.pt,{rank_day_title:"Ranking de {d}",rank_day_sub:"meta {t}",rank_don_title:"Ranking de doações",rank_don_sub:"meta {t} / semana",rank_don_at:"coletado em {d}",rank_none_day:"{n} membro(s) sem resultado nesse dia",rank_none_don:"{n} membro(s) sem doação lançada",rank_don_last:"Última coleta: {d}"});
// Rampage Boss
Object.assign(I18N.pt,{rb_intro:"3 chefes, 3 ataques cada · aparecem às 00:00, 06:00 e 12:00 (hora do servidor), até 24:00. Lance o dano de cada ataque (ex.: 850M, 5.08G, 1.2T).",rb_tank:"Chefe fraco contra Tanques",rb_air:"Chefe fraco contra Aviões",rb_missile:"Chefe fraco contra Mísseis",rb_att:"Ataque {n}",rb_total:"meu dano total · {n}/9 ataques",rb_rank:"{r}º de {n} na aliança",rb_ranking:"Ranking da aliança",rb_participants:"{n} participante(s)",rb_why:"Por que é importante",rbt_1:"Seu dano conta no Alliance Damage Ranking e no top 100 dos comandantes do servidor.",rbt_2:"Todos que causam dano recebem recompensas por correio, proporcionais ao dano.",rbt_3:"Se os 3 chefes caírem, os próximos são mais fortes e dão mais: cada ataque de todos conta.",rbt_4:"Use seus 3 ataques em cada chefe (9 no total): você não perde tropas. Base nível 8 no mínimo.",rbt_5:"Veja o painel “Traits”: cada herói do tipo fraco (Tanques, Aviões ou Mísseis) causa +50 % de dano. Deixe os defensores por último.",rbt_6:"Ative seus buffs (poções de ataque, War Fever, crítico) e equipamento ofensivo; ponha alarmes para 00:00, 06:00 e 12:00.",rbt_7:"Quando um chefe ficar “Vulnerable” (0 PV), toque em Eliminate para recompensas extras. Treine sua formação no Wanted Boss do mesmo tipo.",rb_source:"Baseado no guia Rampage Bosses do lastwarvault.com (fonte não oficial).",rb_saved:"Pontuação salva ✔",set_rb:"Domingo de um Rampage Boss",set_rb_help:"Um domingo em que o evento aconteceu: ele volta a cada 14 dias, e o formulário aparece no fim do Início nessas semanas. Vazio = desativado.",err_rampage_week:"Esta semana não é de Rampage Boss.",err_rampage_value:"Dano ilegível (ex.: 850M, 5.08G, 1.2T).",err_rampage_sunday:"Escolha um domingo."});
// Rampage Boss : un score par boss
Object.assign(I18N.pt,{rb_intro:"3 chefes · aparecem às 00:00, 06:00 e 12:00 (hora do servidor), até 24:00. Lance seu dano total em cada chefe, como mostrado no jogo (ex.: 850M, 5.08G, 1.2T).",rb_dmg:"Dano",rb_total:"meu dano total · {n}/3 chefes"});
// Rampage Boss : le score d'un boss = total de ses 3 attaques
Object.assign(I18N.pt,{rb_intro:"3 chefes · aparecem às 00:00, 06:00 e 12:00 (hora do servidor), até 24:00. Para cada chefe, lance o total dos seus 3 ataques nele (ex.: 850M, 5.08G, 1.2T).",rb_dmg:"Total dos 3 ataques"});
// Rampage Boss : total de l'alliance
Object.assign(I18N.pt,{rb_ally_total:"Total da aliança (jogo)",rb_my_share:"Minha parte",rb_ally_help:"Copie o total da aliança mostrado no Alliance Damage Ranking do jogo (ex.: 1.5T).",rb_members_sum:"Lançado pelos membros ({n})"});
// Journal d'audit (propriétaire)
Object.assign(I18N.pt,{r45_audit:"📜 Registro",au_title:"Registro de auditoria",au_help:"Acessos e alterações de dados, do mais recente ao mais antigo. Visível apenas para o dono.",au_filter:"Tipo",au_search:"Pesquisar (conta, nome, semana…)",au_go:"Pesquisar",au_none:"Nenhuma entrada.",au_more:"Carregar mais",au_anon:"(não conectado)",au_all:"Tudo",au_cat_access:"Acesso",au_cat_entry:"Lançamento",au_cat_admin:"Gestão",au_cat_denied:"Recusado",au_why:"motivo: {w}",au_day:"dia {d}",au_date:"medido em {d}",au_login:"Login",au_login_fail:"Login falhou",au_logout:"Logout",au_invite_accept:"Conta criada (convite)",au_export:"Exportação de dados",au_impersonate_start:"“Ver como”: início",au_impersonate_stop:"“Ver como”: fim",au_install:"Instalação",au_denied:"Ação recusada",au_vs_set:"Pontuação VS",au_vs_import:"Importação rápida",au_don_set:"Doações",au_book_set:"Livro da aliança",au_mvp_set:"MVP da semana",au_train_set:"Trem: designação",au_train_generate:"Trem: gerado",au_train_publish:"Trem: publicação",au_forecast_validate:"Previsão validada",au_ds_self:"Desert Storm: voto",au_ds_pref:"Desert Storm: escolha alterada",au_ds_review:"Desert Storm: aprovação",au_ds_create:"Desert Storm: criado",au_ds_delete:"Desert Storm: excluído",au_ds_dispatch:"Desert Storm: divisão",au_rampage_set:"Rampage Boss: pontuação",au_rampage_alliance:"Rampage Boss: total da aliança",au_member_update:"Membro alterado",au_member_bulkAdd:"Membros adicionados",au_member_delete:"Comandante excluído",au_settings_set:"Configuração alterada",au_settings_lists:"Postos / fases alterados",au_identity_logo:"Logo alterado",au_user_invite:"Convite criado",au_user_role:"Função da conta alterada",au_user_delete:"Conta excluída",au_ann_add:"Anúncio publicado",au_ann_delete:"Anúncio excluído",au_note_add:"Nota interna adicionada",au_note_delete:"Nota interna excluída",au_group_create:"Grupo criado",au_me_lang:"Idioma alterado"});
// Rampage Boss : accès à la saisie du total
Object.assign(I18N.pt,{rb_goto:"Rampage Boss de {d}: o total da aliança é lançado na semana do evento.",rb_goto_btn:"Lançar o total",rb_ally_enter:"Lançar o total da aliança"});
// Lien vers le guide R4/R5
Object.assign(I18N.pt,{r45_guide:"📖 Guia"});
// Heure du serveur (ST) / heure locale
Object.assign(I18N.pt,{tz_local:"Local",tz_toggle:"Alternar entre a hora do servidor (ST) e sua hora local",tz_my:"Meu fuso horário",tz_auto:"Automático ({tz})",set_st:"Hora do servidor (ST)",set_st_help:"Diferença do servidor do jogo em relação ao UTC (Last War: -2). Os horários do Desert Storm são lançados na hora do servidor; cada jogador pode vê-los na hora local.",rb_intro:"3 chefes · aparecem às {times}, até {end}. Para cada chefe, lance o total dos seus 3 ataques nele (ex.: 850M, 5.08G, 1.2T).",rbt_6:"Ative seus buffs (poções de ataque, War Fever, crítico) e equipamento ofensivo; ponha alarmes para {times}.",dsr_vote:"Votação até {d}; sem voto, sem Desert Storm.",slot_team:"Horário da equipe {t} (ST)"});
// Verrouillage des résultats
Object.assign(I18N.pt,{lock_title:"Bloquear:",lock_help:"Depois de conferir os resultados, bloqueie o dia (ou as doações): ele não pode mais ser alterado nem importado e some da lista da importação rápida. Só o dono pode desbloquear.",lock_do:"Bloquear estes resultados",lock_by:"Bloqueado em {d} por {u}",lock_owner_only:"Só o dono pode desbloquear.",lock_confirm:"Bloquear {d}? Só o dono poderá desbloquear.",unlock_confirm:"Desbloquear {d}? Os resultados poderão ser alterados de novo.",lock_done:"{d} bloqueado ✔",unlock_done:"{d} desbloqueado",imp_all_locked:"Todos os resultados desta semana estão bloqueados.",err_locked:"Estes resultados estão bloqueados: peça ao dono para desbloqueá-los.",err_unlock_owner:"Só o dono pode desbloquear resultados."});
Object.assign(I18N.pt,{au_results_lock:"Bloqueio de resultados"});
// « Agir comme » un membre (propriétaire)
Object.assign(I18N.pt,{imp_banner:"Você está agindo como {name}: suas ações são registradas no nome dele e no seu",imp_start:"Agir como este membro"});
// Verrouillage intégré au tableau
Object.assign(I18N.pt,{lock_help_table:"Clique no cadeado de uma coluna (dia ou doações) para bloquear os resultados depois de conferidos: não poderão mais ser alterados nem importados. Só o dono pode desbloquear."});
// Livre d'alliance : un classement hebdomadaire (dimanche)
Object.assign(I18N.pt,{"book_pub": "Publicado {d}", "book_help": "O livro da aliança é publicado no jogo no domingo: um único ranking por semana, 3 nomes por categoria (1º, 2º, 3º).", "book_tally_help": "Número de categorias em que cada jogador aparece no ranking da semana."});
// Livre d'alliance : classements Desert Storm
Object.assign(I18N.pt,{"cat_dsA": "Ranking Desert Storm A", "cat_dsB": "Ranking Desert Storm B"});
// Résultats en accordéons verrouillables, livre : nouvelles catégories + résultat par place
Object.assign(I18N.pt,{"res_collect": "Coleta de resultados", "res_acc_help": "Um bloco por item coletado: abra para lançar ou importar e bloqueie depois de conferir. Um item bloqueado não pode mais ser alterado nem importado; um R4/R5 pode desbloqueá-lo para corrigir.", "acc_don_on": "coleta de {d}", "acc_syn": "Resumo da semana (somente leitura)", "sum_filled": "{n}/{N} lançados", "sum_low": "{n} abaixo do mínimo", "sum_empty": "nada lançado", "sum_book": "{n}/{N} posições preenchidas", "th_score": "Pontuação", "th_pct_min": "% do mínimo", "th_date": "Medição", "lock_on": "Bloqueado", "lock_off": "Bloquear", "lock_unlock_hint": "Desbloqueie para corrigir.", "res_min_day": "Mínimo diário: <b>{min}</b> (vermelho = abaixo do mínimo).", "res_don_line": "Meta: <b>{v}</b> de doações na semana; lance o total semanal de cada jogador.", "imp_short": "Importação rápida", "rb_ally_short": "aliança {v}", "rb_n_members": "{n} membro(s)", "lock_confirm": "Bloquear {d}? Nenhuma alteração ou importação até ser desbloqueado.", "err_locked": "Estes resultados estão bloqueados: um R4/R5 precisa desbloqueá-los antes de qualquer alteração.", "book_help": "O livro da aliança é publicado no jogo no domingo: um ranking por categoria, 3 posições (nome + resultado, para acompanhar as estatísticas semana a semana).", "book_val_ph": "Resultado", "book_tally_help": "Categorias em que cada jogador aparece nesta semana.", "book_cats": "Categorias", "err_book_noname": "Escolha primeiro o jogador desta posição.", "cat_doom": "Doom Elite Slayer", "cat_crush": "Soldier Crusher", "cat_destroy": "Great Destroyer", "cat_exmvp": "Alliance Exercise MVP"});
// Dons : la date de collecte (du jour par défaut) choisit la semaine
Object.assign(I18N.pt,{"don_date_lbl": "Data da coleta", "don_date_help2": "Por padrão, a data de hoje. Estas doações contam para a semana {w}; um domingo (dia de coleta) conta para a semana que acabou de terminar. Escolher outra data mostra a semana certa.", "don_week_switched": "Doações da semana {w}"});
// Saisie des scores (Rampage, livre) : virgule, G, message d'erreur et confirmation
Object.assign(I18N.pt,{"err_dmg_input": "“{v}” não é uma pontuação legível. Exemplos: 850M, 5,08G, 1,2G, 1.2T ou 4 500 000 000 (coloque a unidade ao usar vírgula).", "err_rampage_value": "Pontuação ilegível. Exemplos: 850M, 5,08G, 1,2G, 1.2T ou 4 500 000 000.", "rb_saved_v": "Pontuação salva ✔ ({v})", "rb_cleared": "Pontuação apagada"});
// Rampage Boss : classement serveur « Total Damage Ranking »
Object.assign(I18N.pt,{"rb_server_rank": "Ranking do servidor (Total Damage Ranking)", "rb_server_short": "servidor", "rb_server_rank_help": "Posição da aliança no ranking do servidor “Total Damage Ranking” do jogo (ex. 3 para 3º).", "err_rb_rank": "Posição inválida: um número de 1 a 9999.", "rb_rank_saved": "Ranking do servidor salvo ✔ (#{r})"});
// Rampage Boss : rang serveur « Total Damage Ranking » de chaque joueur
Object.assign(I18N.pt,{"rb_my_server_rank": "Minha posição no servidor", "rb_my_server_rank_help": "Total Damage Ranking (ex. 152 para 152º)", "rb_server_rank": "Ranking do servidor (Total Damage Ranking)", "rb_th_server": "Posição no servidor", "rb_server_short": "servidor", "err_rb_rank": "Posição inválida: um número inteiro (ex. 152).", "rb_rank_saved": "Posição no servidor salva ✔ (#{r})"});
// Menu du compte : version de l'application et du cache
Object.assign(I18N.pt,{"app_version": "Versão", "app_cache": "Cache"});
/* Photos de l'alliance */
Object.assign(I18N.pt,{r45_photos:"Fotos",ph_title:"Nova foto da aliança",ph_help:"Cole uma linha por comandante: nome, rank, poder. Separadores: tabulação (copiado de uma planilha), ponto e vírgula ou espaço. Ex.: “DarkWolf ; R4 ; 123 456 789” ou “Lyra R3 98,5M”.",ph_at:"Data e hora da foto ({tz})",ph_check:"Verificar",ph_save:"Salvar foto ({n} linhas)",ph_create:"Criar {n} novo(s) membro(s)",ph_created:"{n} membro(s) criado(s) ✔",ph_sum:"{ok} reconhecido(s) · {u} desconhecido(s) · {e} linha(s) ignorada(s)",ph_st_ok:"Reconhecido",ph_st_unknown:"Desconhecido",ph_st_dup:"Duplicado",ph_st_format:"Ilegível",ph_st_rank:"Rank inválido",ph_st_power:"Poder inválido",ph_unknown_help:"Nomes desconhecidos ficam na foto mas não atualizam nenhuma ficha: crie-os como membros ou corrija a grafia. As linhas em vermelho não são salvas.",ph_saved:"Foto salva: {n} linhas, {u} ficha(s) atualizada(s) ✔",ph_saved_old:"Foto salva ({n} linhas). Existe uma foto mais recente: as fichas não foram alteradas.",ph_hist:"Histórico de fotos",ph_none:"Nenhuma foto ainda.",ph_row:"{n} comandantes · {m} reconhecidos · poder total {p}",ph_by:"por {u}",ph_view:"Ver",ph_hide:"Ocultar",ph_del_confirm:"Excluir a foto de {d}? As fichas dos membros não são alteradas.",ph_latest_note:"A foto mais recente atualiza o rank e o poder nas fichas dos membros.",my_photo_title:"Minha última foto",my_photo_since:"Evolução desde {at}",ph_th_rank:"Rank",ph_th_power:"Poder",ph_th_status:"Status",err_photo_date:"Data e hora da foto inválidas.",err_photo_empty:"Nenhuma linha válida para salvar."});
/* Photos : niveau de QG, commandants sans fiche */
Object.assign(I18N.pt,{ph_help:"Cole uma linha por comandante: nome, rank, nível do QG, poder. Separadores: tabulação (copiado de uma planilha), ponto e vírgula ou espaço. Ex.: “DarkWolf ; R4 ; 30 ; 123 456 789” ou “Lyra R3 28 98,5M”. Com espaços, escreva “QG28” se o poder tiver espaços. O QG é opcional.",ph_th_hq:"QG",ph_st_hq:"QG inválido",my_photo_hq:"QG {n}",ph_nf_title:"Comandantes sem ficha de membro ({n})",ph_nf_msg:"“{name}” não tem ficha de membro.",ph_nf_line:"linha {n}",ph_nf_link:"Vincular a um membro existente",ph_nf_suggest:"Nomes parecidos",ph_nf_all:"Todos os membros",ph_nf_rename:"Ou corrigir o nome enviado",ph_nf_apply:"Aplicar",ph_nf_or:"Ou",ph_nf_create:"Criar o membro com estes dados",ph_nf_keep:"Sem escolha, estas linhas ficam na foto sem atualizar nenhuma ficha.",ph_created_one:"Membro “{name}” criado ✔"});
/* Photos : explication des lignes ignorées */
Object.assign(I18N.pt,{ph_bad_title:"Linhas ignoradas ({n}): não serão salvas",ph_bad_fix:"Corrija-as na caixa de texto acima e clique em “Verificar”.",ph_bad_line:"Linha {n}",ph_why_format:"Formato não reconhecido: são necessários pelo menos nome, rank e poder, separados por tabulação, ponto e vírgula ou espaço. Ex.: “DarkWolf ; R4 ; 30 ; 123 456 789”.",ph_why_rank:"Rank não reconhecido: na 2ª posição, escreva R1 a R5 (ou 1 a 5).",ph_why_power:"Poder ilegível ou zero: na última posição, um número como 123 456 789, 98,5M ou 1,2B.",ph_why_hq:"Nível do QG inválido: na 3ª posição, um número inteiro de 1 a 99 (ou nada se não souber).",ph_why_dup:"“{name}” já está na linha {first}: só a primeira linha é mantida. Remova a duplicata ou corrija o nome."});
/* Photos : taille du collage */
Object.assign(I18N.pt,{ph_count:"{n} linha(s) colada(s)",err_photo_too_big:"Dados demais de uma vez (máximo {max} linhas): divida a colagem em várias fotos."});
/* Membres : puissance R3/R4/R5 */
Object.assign(I18N.pt,{k_power_r345:"Poder R3 / R4 / R5"});
Object.assign(I18N.pt,{k_pw_total:"Total"});
/* Photos : tableau de bord de suivi */
Object.assign(I18N.pt,{"ph_dash": "Acompanhamento das fotos", "ph_new": "Tirar uma nova foto", "ph_prev": "Ver fotos anteriores", "ph_back": "Painel", "ph_dash_empty": "Nenhuma foto ainda: tire a primeira.", "ph_k_total": "Poder total", "ph_k_cmd": "Comandantes", "ph_k_before": "na anterior", "ph_k_avg": "Poder médio", "ph_k_missing": "Membros ausentes da foto", "ph_chart": "Evolução do poder total", "ph_cmp_none": "Só uma foto: a evolução aparecerá com a próxima.", "ph_since": "Desde a foto de {at}", "ph_gain": "Maiores progressos", "ph_loss": "Maiores quedas", "ph_none_up": "Nenhum progresso.", "ph_none_dn": "Nenhuma queda.", "ph_moves": "Movimentos", "ph_rankchg": "Mudanças de rank", "ph_newin": "Novos na foto ({n})", "ph_gone": "Na anterior, ausentes da última ({n})", "ph_missing": "Membros ativos ausentes da última foto ({n})", "ph_missing_help": "Estas fichas não foram atualizadas: nome com erro ou membro que saiu?"});
/* VS : mode économie (limite haute) ; archives des photos */
Object.assign(I18N.pt,{"obj_mode": "Modo", "obj_mode_normal": "Normal (só limite mínimo)", "obj_mode_eco": "Economia (limite máximo por dia)", "obj_max": "Limite máximo", "obj_eco_help": "Acima do limite máximo, o excesso é retirado do resultado do dia, como parte do limite mínimo. Ex.: mínimo 10M, máximo 20M, 22M feitos → 2M a mais = 20 % de 10M → 80 %.", "obj_max_bad": "Indique um limite máximo igual ou maior que o mínimo: até lá, o modo economia não se aplica.", "st_over": "Acima do limite máximo", "rule_eco": "Modo economia: acima de {max}/dia, o excesso é descontado (como parte de {min}).", "vs_max_line": "Limite máximo: {max}", "sum_over": "{n} acima do limite máximo", "ph_archives": "Arquivo: fotos anteriores ({n})"});
/* Photos : répartition des niveaux de QG */
Object.assign(I18N.pt,{"ph_hq_title": "Distribuição dos níveis de QG ao longo do tempo", "ph_hq_period": "Período", "ph_rg_3m": "3 meses", "ph_rg_6m": "6 meses", "ph_rg_1y": "1 ano", "ph_rg_all": "Tudo", "ph_hq_none": "Nenhuma foto com nível de QG neste período.", "ph_hq_unk": "QG desconhecido", "ph_hq_n": "{n} comandantes", "ph_hq_table": "Ver os números", "ph_hq_date": "Foto"});
/* Ma dernière photo : classement dans l'alliance et parmi le même niveau de QG */
Object.assign(I18N.pt,{"my_photo_pos": "Classificação na aliança", "my_photo_hqpos": "Classificação entre QG {n}", "my_photo_of": "{p}º / {n}", "my_photo_up": "{n} posição(ões) ganha(s) desde a foto anterior", "my_photo_down": "{n} posição(ões) perdida(s) desde a foto anterior"});
Object.assign(I18N.pt,{my_photo_of1:"1º / {n}"});
/* Accueil : historique de mes photos et % des objectifs VS */
Object.assign(I18N.pt,{"my_ph_hist": "Histórico das minhas fotos", "my_ph_hist_n": "{n} fotos", "my_ph_evo": "Evolução", "my_ph_pos": "Classificação", "my_ph_vs": "Objetivos VS", "my_ph_vs_hint": "Objetivos VS: % atingido na semana da foto (objetivo {req} %). Só os seus dados são mostrados."});
/* Membres : lecture compacte, fiche d'édition plein écran, édition groupée */
Object.assign(I18N.pt,{"mem_bulk": "Edição em grupo", "mem_edit": "Editar", "mem_close": "Fechar", "mem_edit_saved": "Cada alteração é salva assim que você sai do campo."});
/* Photos : commandants sans fiche membre, présentation compacte */
Object.assign(I18N.pt,{"ph_nf_help": "Geralmente é um erro no nome: corrija o campo (Enter para aplicar) ou clique num membro sugerido. Caso contrário, crie o membro.", "ph_nf_pick": "Vincular a {name}", "ph_nf_nosug": "Nenhum membro parecido", "ph_nf_create_s": "Criar"});
/* Desert Storm : vue Résultats (équipe, score, no-show) */
Object.assign(I18N.pt,{"ds_view_prep": "Preparação", "ds_view_res": "Resultados", "dsr_view": "Vista", "dsr_help": "Para cada jogador: equipe, pontuação (ex. 1,2M ou 850k) e “No-show” se não veio. Pontuações e no-shows só são visíveis para R4/R5.", "dsr_team": "Equipe", "dsr_score": "Pontuação", "dsr_noshow": "No-show", "dsr_remove": "Remover", "dsr_kpi": "{n} jogadores · {f} preenchidos", "dsr_ns_n": "{n} no-show", "dsr_none": "Nenhum jogador em uma equipe.", "dsr_add": "Adicionar jogador", "dsr_add_ph": "Escolha um membro…", "ds_score_unassigned": "Este jogador não está em nenhuma equipe."});
/* En-tête : burger unique sur grand écran */
Object.assign(I18N.pt,{"menu_main": "Menu"});
Object.assign(I18N.pt,{"my_ph_obj": "Objetivos", "my_ph_obj_hint": "Objetivos: resumo da semana da foto (VS + doações), calculado como “Meus objetivos da semana”. Só os seus dados são mostrados."});
/* Objectifs : filtre QG et aide de la recherche */
Object.assign(I18N.pt,{"rf_hq": "Filtrar por QG", "rf_hq_all": "Todos os QG", "rf_help_title": "Pesquisa: palavras-chave", "rf_h_name": "Nome: algumas letras, ex. <code>dark</code>", "rf_h_rank": "Rank: <code>r1</code> a <code>r5</code>, ou <code>ex</code>", "rf_h_hq": "QG exato: <code>qg30</code> (ou <code>hq30</code>)", "rf_h_hqplus": "QG mínimo: <code>qg30+</code> = QG 30 ou mais", "rf_h_combo": "Combine com espaços: <code>r3 qg30+</code>"});
/* Objectifs du jour : aucune donnée, objectif et coffres */
Object.assign(I18N.pt,{"vs_nodata": "Nenhum dado inserido por enquanto", "vs_reach": "Atingir {min}", "vs_reach_chests": "Atingir {min} ({n} baús)", "obj_chests": "Baús obtidos no objetivo:"});
Object.assign(I18N.pt,{rank_day_sub:"Meta VS"});
Object.assign(I18N.pt,{"vs_reach": "Lembre-se de atingir {min} nesse dia", "vs_reach_chests": "Lembre-se de atingir {min} nesse dia ({n} baús de recompensa)", "vs_reach_today": "Lembre-se de atingir {min} hoje", "vs_reach_today_chests": "Lembre-se de atingir {min} hoje ({n} baús de recompensa)"});
/* Objectifs du jour sans résultat : « Objectif bas du VS … » (même texte quel que soit le jour) */
Object.assign(I18N.pt,{"vs_reach": "Meta mínima do VS {min}", "vs_reach_chests": "Meta mínima do VS {min} ({n} baús de recompensa)", "vs_reach_today": "Meta mínima do VS {min}", "vs_reach_today_chests": "Meta mínima do VS {min} ({n} baús de recompensa)"});
/* « Objectif du VS … » : la notion haut/bas ne sert qu'à la limite haute */
Object.assign(I18N.pt,{"vs_reach": "Meta do VS {min}", "vs_reach_chests": "Meta do VS {min} ({n} baús de recompensa)", "vs_reach_today": "Meta do VS {min}", "vs_reach_today_chests": "Meta do VS {min} ({n} baús de recompensa)"});
Object.assign(I18N.pt,{"obj_mode_normal": "Normal (só o objetivo)", "obj_eco_help": "Acima do limite máximo, o excesso é retirado do resultado do dia, como parte do objetivo. Ex.: objetivo 10M, limite máximo 20M, 22M feitos → 2M a mais = 20 % de 10M → 80 %.", "obj_max_bad": "Indique um limite máximo igual ou maior que o objetivo: até lá, o modo economia não se aplica."});
/* Desert Storm : trois vues, no-show / inscriptions */
Object.assign(I18N.pt,{"ds_tab_att": "Histórico de presenças", "ds_step_inst": "1. Instância", "ds_step_teams": "2. Equipes", "att_ratio_tt": "{a} no-show em {n} inscrição(ões) nas últimas {w} semanas", "att_col_ratio": "No-show / inscr.", "att_col_ratio_tt": "No-shows / inscrições (atribuído a uma equipe) no período"});
Object.assign(I18N.pt,{"ds_teams_locked": "Disponível depois de criar a instância: validação dos votos, inscrições e composição das equipes.", "ds_res_noinst": "Nenhuma instância nesta semana: crie-a primeiro na aba Preparação.", "ds_go_prep": "Ir para a preparação"});
/* Photos : modifier une photo existante */
Object.assign(I18N.pt,{"ph_edit": "Editar", "ph_edit_title": "Editar a foto de {d}", "ph_edit_help": "Corrija a data ou as linhas (adicione um comandante que falta, remova uma linha…), verifique e salve: a foto é totalmente substituída.", "ph_edit_save": "Salvar alterações ({n} linhas)", "ph_edit_saved": "Foto alterada: {n} linhas, {u} ficha(s) atualizada(s) ✔"});
Object.assign(I18N.pt,{"ds_tab_strat": "Estratégia"});
Object.assign(I18N.pt,{"ds_team_view": "Equipe exibida"});
Object.assign(I18N.pt,{"ds_tab_ann": "Anúncio"});
Object.assign(I18N.pt,{"comp_s1": "1. Atribuição dos jogadores", "comp_pool_empty": "Todos os jogadores validados estão numa equipe."});
/* Desert Storm : onglet Historique (individuel / équipes), issue des matchs */
Object.assign(I18N.pt,{"ds_tab_hist": "Histórico", "dsh_ind": "Resultados individuais", "dsh_team": "Equipes", "dsh_period": "Período", "dsh_p_5": "5 semanas", "dsh_p_10": "10 semanas", "dsh_p_all": "Tudo", "dsh_none": "Nenhum Desert Storm no período.", "dsh_none_ind": "Nenhum jogador atribuído no período.", "dsh_wins_l": "vitórias / partidas", "dsh_date": "Data", "dsh_opp": "Adversário", "dsh_total": "Pontuação", "dsh_team_hint": "Vitórias / partidas: só contam os Desert Storm com resultado informado (aba Resultados).", "dsh_legend": "Pontuação de cada Desert Storm · NS = no-show · · = atribuído sem pontuação · vazio = não atribuído. Média das pontuações informadas.", "dsh_avg": "Média", "dsh_noscore": "Atribuído, sem pontuação", "ds_outcome": "Resultado", "ds_win": "Vitória", "ds_loss": "Derrota"});
/* Objectifs VS : mode choisi chaque semaine (Résultats > roue dentée) */
Object.assign(I18N.pt,{"wk_mode_normal": "Modo normal", "wk_mode_eco": "Modo economia", "wk_mode_set": "Modo dos objetivos da semana", "wk_mode_title": "Modo dos objetivos VS · {w}", "wk_mode_saved": "Modo da semana salvo ✔", "obj_mode_week": "O modo (normal ou economia, com o limite máximo) é escolhido a cada semana: Resultados > engrenagem."});
Object.assign(I18N.pt,{"obj_max_hint": "modo economia", "wk_max_from_rules": "Limite máximo do modo economia: {max} / dia, definido nas regras.", "wk_max_none": "Nenhum limite máximo definido: defina-o primeiro nas regras.", "obj_mode_week": "O modo (normal ou economia) é escolhido a cada semana: Resultados > engrenagem."});
/* Règles : plusieurs modes VS (nom + limite haute) ; Résultats : choix du mode seulement */
Object.assign(I18N.pt,{"vm_title": "Modos dos objetivos VS", "vm_help": "Cada modo define um limite máximo diário: acima dele, o excesso é retirado do resultado do dia, como parte do objetivo (ex. objetivo 10M, limite 20M, 22M feitos → 80 %). O modo é escolhido depois a cada semana em Resultados > engrenagem; sem escolha, a semana fica no modo normal.", "vm_none": "Nenhum modo definido: só o modo normal está disponível.", "vm_name": "Nome do modo", "vm_name_ph": "ex. Economia", "vm_add": "+ Adicionar modo", "vm_save": "Salvar modos", "vm_saved": "Modos salvos ✔", "err_vs_mode": "Cada modo precisa de um nome e de um limite máximo.", "wk_mode_none": "Nenhum modo definido: crie nas regras.", "wk_mode_pick": "Os modos e seus limites máximos são definidos nas regras."});
Object.assign(I18N.pt,{"syn_empty": "Nenhuma pontuação inserida nesta semana."});
/* Objectifs VS : exclure un jour de la semaine */
Object.assign(I18N.pt,{"excl_do": "Excluir este dia dos objetivos", "excl_undo": "Reintegrar este dia", "excl_help": "Ex.: um dia em que tentamos vencer antes de passar ao modo economia: as pontuações continuam visíveis mas não contam nos objetivos da semana.", "excl_on_help": "Este dia não conta nos objetivos da semana (nem % VS, nem mínimos, nem exclusões dos trens).", "excl_chip": "Excluído dos objetivos", "excl_legend": "dia excluído dos objetivos da semana: as pontuações continuam visíveis mas não contam."});
/* Réglages de la semaine : type de ligue et adversaire du VS */
Object.assign(I18N.pt,{"wk_league": "Tipo de liga", "wk_league_ph": "ex. Ouro", "wk_opp": "Adversário", "wk_opp_ph": "ex. #123 [ABC]"});
Object.assign(I18N.pt,{"wk_mode_title": "Configurações da semana · {w}", "wk_mode_set": "Configurações da semana"});
Object.assign(I18N.pt,{"wk_tier": "Tier", "wk_tier_ph": "ex. 2", "wk_server": "Servidor do adversário", "wk_server_ph": "ex. 1234", "wk_server_short": "servidor"});
/* Objectifs : exclure les dons de la semaine */
Object.assign(I18N.pt,{"excl_don_do": "Excluir doações dos objetivos", "excl_don_undo": "Reintegrar doações", "excl_don_help": "As doações continuam visíveis mas não contam nos objetivos da semana (nem pontuação, nem mínimo de doações).", "excl_don_on_help": "As doações não contam nos objetivos desta semana: só o VS é avaliado."});
