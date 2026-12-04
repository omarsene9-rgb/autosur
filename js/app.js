(function(){
'use strict';

/* ---------- Utilitaires ---------- */
var KEY='autosur_db_v1', SKEY='autosur_session_v1';
function $(s,r){return (r||document).querySelector(s);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function uid(){return Math.random().toString(36).slice(2,9);}
function iso(n){var d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);}
function daysTo(s){if(!s)return 99999;var a=new Date(iso(0)),b=new Date(s);return Math.round((b-a)/864e5);}
function fmtMoney(n){return (Number(n)||0).toLocaleString('fr-FR')+' FCFA';}
function fmtDate(s){if(!s)return '—';var p=String(s).split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:s;}
function sum(a,f){return a.reduce(function(t,x){return t+(Number(f(x))||0);},0);}
function toast(msg,bad){var t=document.createElement('div');t.className='tst'+(bad?' bad':'');t.textContent=msg;$('#toast').appendChild(t);setTimeout(function(){t.remove();},3800);}
function rows(keys,arr){return arr.map(function(a){var o={id:uid()};keys.forEach(function(k,i){o[k]=a[i];});return o;});}

/* ---------- Données de démonstration ---------- */
function seed(){
 return {
  profil:{prenom:'Babacar',nom:'Dioume',telephone:'77 123 45 67',email:'babacar@autosur.sn',adresse:'Dakar, Plateau',fa2:false},
  vehicules:rows(['immat','marque','modele','annee','couleur','chassis','assurance','vt'],[
   ['DK-1234-AB','Toyota','Corolla',2018,'Gris','JTDBR32E720012345','Active',iso(25)],
   ['AA-452-TH','Hyundai','Accent',2020,'Blanc','KMHCT41BAFU123456','Active',iso(120)],
   ['DK-8841-CD','Peugeot','508',2016,'Noir','VF38HRHR8GL012345','Expirée',iso(-10)],
   ['TH-3320-EF','Renault','Logan',2019,'Bleu','VF1LSRAH5JV123456','Active',iso(60)],
   ['DK-7765-GH','Kia','Sportage',2021,'Rouge','KNAPN81ABM7123456','Aucune',iso(200)],
   ['MB-1190-IJ','Suzuki','Swift',2017,'Blanc','MA3NYA42S00123456','Expirée',iso(15)],
   ['DK-5508-KL','Nissan','Qashqai',2022,'Gris','SJNFAAJ11U1234567','Active',iso(300)],
   ['SL-2210-MN','Dacia','Duster',2020,'Vert','UU1HSDAJG59123456','Active',iso(45)]
  ]),
  documents:rows(['nom','type','vehicule','expiration','fichier'],[
   ['Carte grise Corolla','Carte grise','DK-1234-AB',iso(400),'carte-grise-corolla.pdf'],
   ['Attestation AXA Corolla',"Attestation d'assurance",'DK-1234-AB',iso(20),'axa-corolla.pdf'],
   ['Facture vidange','Facture','DK-1234-AB','','facture-vidange.jpg'],
   ['Carte grise Accent','Carte grise','AA-452-TH',iso(500),'cg-accent.pdf'],
   ['Attestation NSIA Accent',"Attestation d'assurance",'AA-452-TH',iso(90),'nsia-accent.pdf'],
   ['Attestation Peugeot',"Attestation d'assurance",'DK-8841-CD',iso(-12),'att-508.pdf'],
   ['Carte grise Logan','Carte grise','TH-3320-EF',iso(350),'cg-logan.png'],
   ['Visite technique Logan','Visite technique','TH-3320-EF',iso(60),'vt-logan.pdf'],
   ['Facture pneus','Facture','DK-7765-GH','','pneus.jpg'],
   ['Carte grise Qashqai','Carte grise','DK-5508-KL',iso(700),'cg-qashqai.pdf']
  ]),
  alertes:rows(['type','message','echeance','canal','statut'],[
   ['Assurance',"L'assurance de la Corolla expire bientôt",iso(20),'SMS','Active'],
   ['Assurance',"L'assurance de la Peugeot 508 est expirée",iso(-10),'Push','Active'],
   ['Visite technique','Visite technique Corolla à planifier',iso(25),'E-mail','Active'],
   ['Maintenance','Vidange à prévoir (10 000 km)',iso(12),'Push','Active'],
   ['Visite technique','Visite technique Suzuki Swift imminente',iso(15),'SMS','Active'],
   ['Document','Carte grise Qashqai : renouvellement',iso(700),'E-mail','Traitée'],
   ['Maintenance','Changement des plaquettes de frein',iso(-5),'Push','Traitée'],
   ['Assurance','Renouvellement NSIA Accent',iso(90),'SMS','Active'],
   ['Document','Pièce jointe manquante : facture pneus',iso(5),'Push','Traitée']
  ]),
  assurance:rows(['date','vehicule','compagnie','formule','prime','taux','statut'],[
   [iso(-60),'DK-1234-AB','AXA Sénégal','Tous risques',285000,8,'Souscrit'],
   [iso(-45),'AA-452-TH','NSIA Assurances','Tiers +',142000,10,'Souscrit'],
   [iso(-30),'DK-8841-CD','Allianz Sénégal','Tiers',68000,5,'Devis'],
   [iso(-25),'TH-3320-EF','SUNU Assurances','Tous risques',198000,12,'Souscrit'],
   [iso(-20),'DK-7765-GH','Saham Assurance','Tous risques',310000,9,'Devis'],
   [iso(-12),'MB-1190-IJ','Amsa Assurances','Tiers',59000,6,'Refusé'],
   [iso(-8),'DK-5508-KL','AXA Sénégal','Tous risques',340000,11,'Souscrit'],
   [iso(-3),'SL-2210-MN','NSIA Assurances','Tiers +',155000,7,'Devis']
  ]),
  visites:rows(['vehicule','centre','date','frais','statut'],[
   ['DK-1234-AB','Centre VT Dakar (Hann)',iso(26),2000,'Planifié'],
   ['AA-452-TH','Centre VT Thiès',iso(121),1500,'Planifié'],
   ['DK-8841-CD','Centre VT Rufisque',iso(-30),2500,'Effectué'],
   ['TH-3320-EF','Centre VT Thiès',iso(-70),1500,'Effectué'],
   ['MB-1190-IJ','Centre VT Mbour',iso(16),1800,'Planifié'],
   ['DK-5508-KL','Centre VT Dakar (Hann)',iso(-90),3000,'Effectué'],
   ['SL-2210-MN','Centre VT Saint-Louis',iso(46),2000,'Planifié'],
   ['DK-7765-GH','Centre VT Dakar (Hann)',iso(-15),2000,'Annulé'],
   ['DK-1234-AB','Centre VT Dakar (Hann)',iso(-340),2000,'Effectué']
  ]),
  sos:rows(['date','vehicule','probleme','lieu','depanneur','statut'],[
   [iso(-2),'DK-1234-AB','Batterie à plat','Autoroute à péage, Dakar','Dépannage Express','Terminé'],
   [iso(-9),'AA-452-TH','Crevaison','Route de Mbour, Saly','Auto Secours Thiès','Terminé'],
   [iso(-15),'DK-8841-CD','Moteur en surchauffe','VDN, Dakar','Dépannage Express','Terminé'],
   [iso(-20),'TH-3320-EF','Panne sèche','Thiès centre','SOS Dépanne Sénégal','Terminé'],
   [iso(-30),'MB-1190-IJ','Embrayage défaillant','Mbour, Corniche','Auto Secours Thiès','Refusé'],
   [iso(-40),'DK-5508-KL','Batterie à plat','Almadies, Dakar','Dépannage Express','Terminé'],
   [iso(-1),'SL-2210-MN','Crevaison','Saint-Louis, Pont Faidherbe','SOS Dépanne Sénégal','En cours'],
   [iso(0),'DK-7765-GH','Accident léger','Rond-point Liberté 6','—','En attente']
  ]),
  prestataires:rows(['nom','type','ville','telephone','note','statut'],[
   ['Garage Teranga Auto','Garage','Dakar','33 821 00 01',5,'Validé'],
   ['Garage Sahel Motors','Garage','Dakar','33 822 14 20',4,'Validé'],
   ['Mécanique Moderne','Garage','Thiès','33 951 22 10',4,'Validé'],
   ['Garage du Port','Garage','Mbour','33 957 31 80',3,'En attente'],
   ['Dépannage Express','Dépanneur','Dakar','77 555 10 10',5,'Validé'],
   ['Auto Secours Thiès','Dépanneur','Thiès','77 600 20 20',4,'Validé'],
   ['SOS Dépanne Sénégal','Dépanneur','Saint-Louis','76 300 40 40',4,'Validé'],
   ['Dépan Kaolack','Dépanneur','Kaolack','78 110 55 55',3,'En attente'],
   ['AXA Sénégal','Assurance','Dakar','33 849 05 05',5,'Validé'],
   ['NSIA Assurances','Assurance','Dakar','33 859 90 00',4,'Validé'],
   ['SUNU Assurances','Assurance','Dakar','33 889 02 02',4,'Validé'],
   ['Allianz Sénégal','Assurance','Dakar','33 849 74 74',4,'Validé'],
   ['Centre VT Dakar (Hann)','Centre VT','Dakar','33 832 10 10',4,'Validé'],
   ['Centre VT Thiès','Centre VT','Thiès','33 951 40 40',3,'Validé'],
   ['Centre VT Mbour','Centre VT','Mbour','33 957 60 60',3,'En attente']
  ]),
  paiements:rows(['date','ref','service','montant','moyen','statut'],[
   [iso(-2),'PAY-0001','SOS Panne',15000,'Wave','Payé'],
   [iso(-9),'PAY-0002','SOS Panne',12000,'Orange Money','Payé'],
   [iso(-15),'PAY-0003','SOS Panne',18000,'Wave','Payé'],
   [iso(-20),'PAY-0004','SOS Panne',10000,'Orange Money','Payé'],
   [iso(-30),'PAY-0005','Visite technique',2500,'Wave','Payé'],
   [iso(-45),'PAY-0006','Assurance',142000,'Wave','Payé'],
   [iso(-60),'PAY-0007','Assurance',285000,'Orange Money','Payé'],
   [iso(-25),'PAY-0008','Assurance',198000,'Wave','Payé'],
   [iso(-8),'PAY-0009','Assurance',340000,'Orange Money','Payé'],
   [iso(-70),'PAY-0010','Visite technique',1500,'Wave','Payé'],
   [iso(-1),'PAY-0011','SOS Panne',14000,'Wave','En attente'],
   [iso(-15),'PAY-0012','Visite technique',2000,'Orange Money','Échoué'],
   [iso(-90),'PAY-0013','Visite technique',3000,'Wave','Payé']
  ]),
  demarches:rows(['date','type','vehicule','statut','ref'],[
   [iso(-50),'Carte grise','DK-1234-AB','Terminé','DEM-1001'],
   [iso(-40),'Duplicata carte grise','AA-452-TH','Terminé','DEM-1002'],
   [iso(-30),'Changement de propriétaire','TH-3320-EF','En traitement','DEM-1003'],
   [iso(-22),'Carte grise','DK-7765-GH','Transmis','DEM-1004'],
   [iso(-14),'Changement d\'adresse','DK-5508-KL','Terminé','DEM-1005'],
   [iso(-9),'Duplicata carte grise','MB-1190-IJ','En traitement','DEM-1006'],
   [iso(-4),'Carte grise','SL-2210-MN','Brouillon','DEM-1007'],
   [iso(-1),'Changement de propriétaire','DK-8841-CD','Transmis','DEM-1008']
  ]),
  utilisateurs:rows(['nom','telephone','email','role','statut','inscrit'],[
   ['Babacar Dioume','77 123 45 67','babacar@autosur.sn','Automobiliste','Actif',iso(-200)],
   ['Awa Ndiaye','78 234 56 78','awa.ndiaye@mail.sn','Automobiliste','Actif',iso(-180)],
   ['Moussa Fall','76 345 67 89','moussa.fall@mail.sn','Automobiliste','Actif',iso(-150)],
   ['Fatou Sow','77 456 78 90','fatou.sow@mail.sn','Automobiliste','Suspendu',iso(-120)],
   ['Ibrahima Diop','70 567 89 01','i.diop@mail.sn','Automobiliste','Actif',iso(-100)],
   ['Garage Teranga Auto','33 821 00 01','contact@teranga-auto.sn','Garage','Actif',iso(-90)],
   ['Mécanique Moderne','33 951 22 10','info@mecanique-moderne.sn','Garage','Actif',iso(-85)],
   ['Dépannage Express','77 555 10 10','sos@depannage-express.sn','Dépanneur','Actif',iso(-80)],
   ['Auto Secours Thiès','77 600 20 20','contact@autosecours.sn','Dépanneur','Actif',iso(-70)],
   ['AXA Sénégal','33 849 05 05','partenaires@axa.sn','Assurance','Actif',iso(-60)],
   ['NSIA Assurances','33 859 90 00','partenaires@nsia.sn','Assurance','Actif',iso(-50)],
   ['Cheikh Gueye','75 678 90 12','cheikh.gueye@mail.sn','Automobiliste','Actif',iso(-20)]
  ])
 };
}
function load(){try{var r=localStorage.getItem(KEY);if(r){var d=JSON.parse(r);if(d&&d.vehicules)return d;}}catch(e){}return seed();}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));}catch(e){}}
var db=load();
var session=null;
try{session=JSON.parse(localStorage.getItem(SKEY)||'null');}catch(e){session=null;}

/* ---------- Badges ---------- */
var OK=['Active','Validé','Payé','Terminé','Effectué','Souscrit','Actif','Traitée','Valide','Wave'];
var WARN=['En attente','Planifié','Devis','En cours','Accepté','Bientôt','Transmis','En traitement','Brouillon'];
var BAD=['Expirée','Échoué','Annulé','Refusé','Suspendu','Aucune','Expiré'];
function badge(v){var c='bz';if(OK.indexOf(v)>-1)c='bg';else if(WARN.indexOf(v)>-1)c='bo';else if(BAD.indexOf(v)>-1)c='br';else if(v==='Orange Money')c='bo';else if(v==='Wave')c='bb';return '<span class="badge '+c+'">'+esc(v||'—')+'</span>';}
function stars(n){n=Math.max(0,Math.min(5,Number(n)||0));return '<span class="stars">'+'★'.repeat(n)+'☆'.repeat(5-n)+'</span>';}

/* ---------- Navigation ---------- */
var NAV=[
 {g:'Principal',k:'dashboard',l:'Tableau de bord',i:'🏠'},
 {g:'Mon espace',k:'vehicules',l:'Mes véhicules',i:'🚗'},
 {k:'documents',l:'Coffre-fort',i:'🗂️'},
 {k:'alertes',l:'Alertes',i:'🔔'},
 {g:'Services',k:'assurance',l:'Assurance',i:'🛡️'},
 {k:'visites',l:'Visite technique',i:'🔧'},
 {k:'demarches',l:'Démarches (carte grise)',i:'📄'},
 {k:'sos',l:'SOS Panne',i:'🆘'},
 {k:'prestataires',l:'Prestataires',i:'📍'},
 {g:'Compte',k:'paiements',l:'Paiements',i:'💳'},
 {k:'historique',l:'Historique',i:'🕘'},
 {k:'profil',l:'Mon profil',i:'👤'},
 {g:'Administration',k:'stats',l:'Statistiques',i:'📊',admin:true},
 {k:'utilisateurs',l:'Utilisateurs',i:'👥',admin:true}
];
function navOf(k){for(var i=0;i<NAV.length;i++)if(NAV[i].k===k)return NAV[i];return null;}
function quick(keys){
 var h='<a class="chip home" href="#/dashboard">🏠 Tableau de bord</a>';
 keys.forEach(function(k){var n=navOf(k);if(!n)return;if(n.admin&&(!session||session.role!=='admin'))return;h+='<a class="chip" href="#/'+k+'">'+n.i+' '+esc(n.l)+'</a>';});
 return '<div class="quick">'+h+'</div>';
}

/* ---------- Configuration des pages (tableaux) ---------- */
var CENTRES=['Centre VT Dakar (Hann)','Centre VT Thiès','Centre VT Mbour','Centre VT Rufisque','Centre VT Saint-Louis'];
var P={
 vehicules:{title:'Mes véhicules',single:'véhicule',i:'🚗',desc:'Fiches de vos véhicules, assurance et visite technique.',col:'vehicules',dist:'assurance',
  links:['documents','assurance','visites','alertes','sos'],
  kpis:function(r){return [
   {l:'Véhicules enregistrés',v:r.length,i:'🚗',c:'g'},
   {l:'Assurance active',v:r.filter(function(x){return x.assurance==='Active';}).length,i:'🛡️',c:'b',to:'assurance'},
   {l:'Visites à venir (30 j)',v:r.filter(function(x){var d=daysTo(x.vt);return d>=0&&d<=30;}).length,i:'🔧',c:'o',to:'visites'},
   {l:'Assurance expirée / absente',v:r.filter(function(x){return x.assurance!=='Active';}).length,i:'⚠️',c:'r',to:'alertes'}];},
  cols:[{k:'immat',l:'Immatriculation'},{k:'marque',l:'Marque'},{k:'modele',l:'Modèle'},{k:'annee',l:'Année'},{k:'couleur',l:'Couleur'},{k:'assurance',l:'Assurance',t:'badge'},{k:'vt',l:'Prochaine VT',t:'date'}],
  filters:['marque','couleur','assurance'],
  fields:[{k:'immat',l:'Immatriculation',req:1,ph:'DK-1234-AB'},{k:'marque',l:'Marque',req:1},{k:'modele',l:'Modèle',req:1},{k:'annee',l:'Année',t:'number',min:1980,max:2100},{k:'couleur',l:'Couleur'},{k:'chassis',l:'N° de châssis'},{k:'assurance',l:'Statut assurance',t:'select',o:['Active','Expirée','Aucune']},{k:'vt',l:'Prochaine visite technique',t:'date'}]},
 documents:{title:'Coffre-fort numérique',single:'document',i:'🗂️',desc:'Vos documents (PDF, JPG, PNG) liés à vos véhicules, avec suivi d\'expiration.',col:'documents',dist:'etat',dateK:'expiration',
  links:['vehicules','alertes','assurance','demarches'],
  kpis:function(r){return [
   {l:'Documents stockés',v:r.length,i:'🗂️',c:'g'},
   {l:'Expirent sous 30 jours',v:r.filter(function(x){var d=daysTo(x.expiration);return x.expiration&&d>=0&&d<=30;}).length,i:'⏳',c:'o',to:'alertes'},
   {l:'Documents expirés',v:r.filter(function(x){return x.expiration&&daysTo(x.expiration)<0;}).length,i:'⚠️',c:'r'},
   {l:'Véhicules liés',v:new Set(r.map(function(x){return x.vehicule;})).size,i:'🚗',c:'b',to:'vehicules'}];},
  cols:[{k:'nom',l:'Document'},{k:'type',l:'Type'},{k:'vehicule',l:'Véhicule'},{k:'expiration',l:'Expiration',t:'date'},{k:'etat',l:'État',t:'badge',f:function(r){if(!r.expiration)return 'Sans échéance';var d=daysTo(r.expiration);return d<0?'Expiré':d<=30?'Bientôt':'Valide';}},{k:'fichier',l:'Fichier'}],
  filters:['type','vehicule','etat'],
  fields:[{k:'nom',l:'Nom du document',req:1,full:1},{k:'type',l:'Type',t:'select',o:['Carte grise',"Attestation d'assurance",'Visite technique','Facture','Autre']},{k:'vehicule',l:'Véhicule lié',t:'vehicle'},{k:'expiration',l:'Date d\'expiration',t:'date'},{k:'fichier',l:'Fichier (PDF, JPG, PNG)',t:'file',full:1}]},
 alertes:{title:'Alertes & notifications',single:'alerte',i:'🔔',desc:'Échéances surveillées : assurance, contrôle technique, maintenance.',col:'alertes',dist:'type',dateK:'echeance',
  links:['vehicules','documents','assurance','visites'],
  extra:'<button class="btn ghost" data-act="gen">⚡ Actualiser les échéances</button>',
  kpis:function(r){return [
   {l:'Alertes actives',v:r.filter(function(x){return x.statut==='Active';}).length,i:'🔔',c:'o'},
   {l:'Alertes traitées',v:r.filter(function(x){return x.statut==='Traitée';}).length,i:'✅',c:'g'},
   {l:'Échéance sous 15 jours',v:r.filter(function(x){var d=daysTo(x.echeance);return x.statut==='Active'&&d>=0&&d<=15;}).length,i:'⏳',c:'r'},
   {l:'Canal SMS',v:r.filter(function(x){return x.canal==='SMS';}).length,i:'💬',c:'b'}];},
  cols:[{k:'echeance',l:'Échéance',t:'date'},{k:'type',l:'Type'},{k:'message',l:'Message'},{k:'canal',l:'Canal'},{k:'statut',l:'Statut',t:'badge'}],
  filters:['type','canal','statut'],
  fields:[{k:'type',l:'Type',t:'select',o:['Assurance','Visite technique','Maintenance','Document']},{k:'canal',l:'Canal',t:'select',o:['Push','SMS','E-mail']},{k:'message',l:'Message',req:1,full:1},{k:'echeance',l:'Échéance',t:'date',req:1},{k:'statut',l:'Statut',t:'select',o:['Active','Traitée']}]},
 assurance:{title:'Assurance',single:'demande d\'assurance',i:'🛡️',desc:'Devis, offres partenaires et commissions d\'apport d\'affaires (5 % à 12 %).',col:'assurance',dist:'statut',dateK:'date',
  links:['vehicules','documents','paiements','prestataires'],
  kpis:function(r){var s=r.filter(function(x){return x.statut==='Souscrit';});return [
   {l:'Demandes / devis',v:r.length,i:'📝',c:'b'},
   {l:'Contrats souscrits',v:s.length,i:'🛡️',c:'g'},
   {l:'Primes souscrites',v:fmtMoney(sum(s,function(x){return x.prime;})),i:'💰',c:'o',to:'paiements'},
   {l:'Commissions estimées',v:fmtMoney(Math.round(sum(s,function(x){return x.prime*x.taux/100;}))),i:'📈',c:'v'}];},
  cols:[{k:'date',l:'Date',t:'date'},{k:'vehicule',l:'Véhicule'},{k:'compagnie',l:'Compagnie'},{k:'formule',l:'Formule'},{k:'prime',l:'Prime',t:'money'},{k:'taux',l:'Taux',t:'pct'},{k:'commission',l:'Commission',t:'money',f:function(r){return Math.round(r.prime*r.taux/100);}},{k:'statut',l:'Statut',t:'badge'}],
  filters:['compagnie','formule','statut'],
  fields:[{k:'date',l:'Date de la demande',t:'date',req:1,def:'today'},{k:'vehicule',l:'Véhicule',t:'vehicle'},{k:'compagnie',l:'Compagnie',t:'select',o:['AXA Sénégal','NSIA Assurances','Allianz Sénégal','SUNU Assurances','Saham Assurance','Amsa Assurances']},{k:'formule',l:'Formule',t:'select',o:['Tiers','Tiers +','Tous risques']},{k:'prime',l:'Prime (FCFA)',t:'number',req:1,min:0},{k:'taux',l:'Taux de commission (5–12 %)',t:'number',req:1,min:5,max:12},{k:'statut',l:'Statut',t:'select',o:['Devis','Souscrit','Refusé']}]},
 visites:{title:'Visite technique',single:'rendez-vous',i:'🔧',desc:'Rendez-vous de visite technique et frais de facilitation (1 500 – 3 000 FCFA).',col:'visites',dist:'statut',dateK:'date',
  links:['vehicules','alertes','paiements','prestataires'],
  kpis:function(r){return [
   {l:'Rendez-vous',v:r.length,i:'📅',c:'b'},
   {l:'Planifiés',v:r.filter(function(x){return x.statut==='Planifié';}).length,i:'⏳',c:'o'},
   {l:'Effectués',v:r.filter(function(x){return x.statut==='Effectué';}).length,i:'✅',c:'g'},
   {l:'Frais de facilitation',v:fmtMoney(sum(r.filter(function(x){return x.statut==='Effectué';}),function(x){return x.frais;})),i:'💰',c:'v',to:'paiements'}];},
  cols:[{k:'date',l:'Date',t:'date'},{k:'vehicule',l:'Véhicule'},{k:'centre',l:'Centre'},{k:'frais',l:'Frais',t:'money'},{k:'statut',l:'Statut',t:'badge'}],
  filters:['centre','vehicule','statut'],
  fields:[{k:'vehicule',l:'Véhicule',t:'vehicle'},{k:'centre',l:'Centre de visite',t:'select',o:CENTRES},{k:'date',l:'Date du rendez-vous',t:'date',req:1,def:'today'},{k:'frais',l:'Frais (1 500 – 3 000 FCFA)',t:'number',req:1,min:1500,max:3000,defv:2000},{k:'statut',l:'Statut',t:'select',o:['Planifié','Effectué','Annulé']}]},
 demarches:{title:'Démarches administratives',single:'démarche',i:'📄',desc:'Dossiers carte grise : suivi prêt pour les futures API administratives officielles.',col:'demarches',dist:'statut',dateK:'date',
  links:['vehicules','documents','historique','paiements'],
  kpis:function(r){return [
   {l:'Dossiers',v:r.length,i:'📄',c:'b'},
   {l:'En traitement / transmis',v:r.filter(function(x){return x.statut==='En traitement'||x.statut==='Transmis';}).length,i:'⏳',c:'o'},
   {l:'Terminés',v:r.filter(function(x){return x.statut==='Terminé';}).length,i:'✅',c:'g'},
   {l:'Brouillons',v:r.filter(function(x){return x.statut==='Brouillon';}).length,i:'✏️',c:'v'}];},
  cols:[{k:'date',l:'Date',t:'date'},{k:'ref',l:'Référence'},{k:'type',l:'Type de démarche'},{k:'vehicule',l:'Véhicule'},{k:'statut',l:'Statut',t:'badge'}],
  filters:['type','vehicule','statut'],
  fields:[{k:'type',l:'Type de démarche',t:'select',o:['Carte grise','Duplicata carte grise','Changement de propriétaire',"Changement d'adresse"]},{k:'vehicule',l:'Véhicule',t:'vehicle'},{k:'date',l:'Date',t:'date',req:1,def:'today'},{k:'ref',l:'Référence',req:1,ph:'DEM-1009',defv:'auto:DEM-'},{k:'statut',l:'Statut',t:'select',o:['Brouillon','Transmis','En traitement','Terminé']}]},
 sos:{title:'SOS Panne',single:'demande SOS',i:'🆘',desc:'Alertes d\'assistance géolocalisées et suivi des interventions.',col:'sos',dist:'statut',dateK:'date',
  links:['prestataires','vehicules','paiements','historique'],
  extra:'<button class="btn red" data-act="sosgeo">🆘 Lancer un SOS</button>',
  kpis:function(r){return [
   {l:'Demandes SOS',v:r.length,i:'🆘',c:'r'},
   {l:'En attente / en cours',v:r.filter(function(x){return x.statut==='En attente'||x.statut==='En cours';}).length,i:'⏳',c:'o'},
   {l:'Interventions terminées',v:r.filter(function(x){return x.statut==='Terminé';}).length,i:'✅',c:'g'},
   {l:'Dépanneurs partenaires',v:db.prestataires.filter(function(x){return x.type==='Dépanneur'&&x.statut==='Validé';}).length,i:'🚛',c:'b',to:'prestataires'}];},
  cols:[{k:'date',l:'Date',t:'date'},{k:'vehicule',l:'Véhicule'},{k:'probleme',l:'Problème'},{k:'lieu',l:'Localisation'},{k:'depanneur',l:'Dépanneur'},{k:'statut',l:'Statut',t:'badge'}],
  filters:['probleme','depanneur','statut'],
  fields:[{k:'vehicule',l:'Véhicule',t:'vehicle'},{k:'probleme',l:'Problème',t:'select',o:['Batterie à plat','Crevaison','Panne sèche','Moteur en surchauffe','Embrayage défaillant','Accident léger','Autre']},{k:'lieu',l:'Localisation (adresse ou GPS)',req:1,full:1},{k:'depanneur',l:'Dépanneur',t:'depanneur'},{k:'date',l:'Date',t:'date',req:1,def:'today'},{k:'statut',l:'Statut',t:'select',o:['En attente','Accepté','En cours','Terminé','Refusé']}]},
 prestataires:{title:'Prestataires partenaires',single:'prestataire',i:'📍',desc:'Garages, dépanneurs, assureurs et centres de visite technique.',col:'prestataires',dist:'type',
  links:['sos','assurance','visites','vehicules'],
  kpis:function(r){return [
   {l:'Partenaires',v:r.length,i:'📍',c:'g'},
   {l:'Validés',v:r.filter(function(x){return x.statut==='Validé';}).length,i:'✅',c:'b'},
   {l:'En attente de validation',v:r.filter(function(x){return x.statut==='En attente';}).length,i:'⏳',c:'o'},
   {l:'Note moyenne',v:r.length?(sum(r,function(x){return x.note;})/r.length).toFixed(1)+' / 5':'—',i:'⭐',c:'v'}];},
  cols:[{k:'nom',l:'Nom'},{k:'type',l:'Type'},{k:'ville',l:'Ville'},{k:'telephone',l:'Téléphone'},{k:'note',l:'Évaluation',t:'stars'},{k:'statut',l:'Statut',t:'badge'}],
  filters:['type','ville','statut'],
  fields:[{k:'nom',l:'Nom',req:1,full:1},{k:'type',l:'Type',t:'select',o:['Garage','Dépanneur','Assurance','Centre VT']},{k:'ville',l:'Ville',req:1},{k:'telephone',l:'Téléphone',req:1},{k:'note',l:'Évaluation (0–5)',t:'number',min:0,max:5,defv:4},{k:'statut',l:'Statut',t:'select',o:['Validé','En attente']}]},
 paiements:{title:'Paiements',single:'paiement',i:'💳',desc:'Paiements numériques Wave et Orange Money.',col:'paiements',dist:'moyen',dateK:'date',
  links:['assurance','visites','sos','historique'],
  kpis:function(r){var p=r.filter(function(x){return x.statut==='Payé';});return [
   {l:'Total payé',v:fmtMoney(sum(p,function(x){return x.montant;})),i:'💰',c:'g'},
   {l:'Transactions',v:r.length,i:'🧾',c:'b'},
   {l:'Via Wave',v:r.filter(function(x){return x.moyen==='Wave';}).length,i:'🌊',c:'v'},
   {l:'En attente / échoués',v:r.filter(function(x){return x.statut!=='Payé';}).length,i:'⚠️',c:'r'}];},
  cols:[{k:'date',l:'Date',t:'date'},{k:'ref',l:'Référence'},{k:'service',l:'Service'},{k:'montant',l:'Montant',t:'money'},{k:'moyen',l:'Moyen',t:'badge'},{k:'statut',l:'Statut',t:'badge'}],
  filters:['service','moyen','statut'],
  fields:[{k:'ref',l:'Référence',req:1,defv:'auto:PAY-'},{k:'date',l:'Date',t:'date',req:1,def:'today'},{k:'service',l:'Service',t:'select',o:['Assurance','Visite technique','SOS Panne','Démarche']},{k:'montant',l:'Montant (FCFA)',t:'number',req:1,min:1},{k:'moyen',l:'Moyen de paiement',t:'select',o:['Wave','Orange Money']},{k:'statut',l:'Statut',t:'select',o:['Payé','En attente','Échoué']}]},
 historique:{title:'Historique des services',single:'service',i:'🕘',desc:'Toutes vos opérations réunies : visites, SOS, assurances, paiements, démarches.',readonly:1,dist:'service',dateK:'date',
  links:['paiements','visites','sos','assurance','demarches'],
  compute:function(){
   var all=[].concat(
    db.visites.map(function(r){return {date:r.date,service:'Visite technique',vehicule:r.vehicule,detail:r.centre,statut:r.statut};}),
    db.sos.map(function(r){return {date:r.date,service:'SOS Panne',vehicule:r.vehicule,detail:r.probleme,statut:r.statut};}),
    db.assurance.map(function(r){return {date:r.date,service:'Assurance',vehicule:r.vehicule,detail:r.compagnie+' – '+r.formule,statut:r.statut};}),
    db.paiements.map(function(r){return {date:r.date,service:'Paiement',vehicule:'—',detail:fmtMoney(r.montant)+' · '+r.moyen,statut:r.statut};}),
    db.demarches.map(function(r){return {date:r.date,service:'Démarche',vehicule:r.vehicule,detail:r.type+' ('+r.ref+')',statut:r.statut};})
   );
   all.sort(function(a,b){return String(b.date).localeCompare(String(a.date));});
   return all.map(function(r,i){r.id='h'+i;return r;});
  },
  kpis:function(r){return [
   {l:'Opérations',v:r.length,i:'🕘',c:'b'},
   {l:'Visites techniques',v:r.filter(function(x){return x.service==='Visite technique';}).length,i:'🔧',c:'g',to:'visites'},
   {l:'Interventions SOS',v:r.filter(function(x){return x.service==='SOS Panne';}).length,i:'🆘',c:'r',to:'sos'},
   {l:'Paiements',v:r.filter(function(x){return x.service==='Paiement';}).length,i:'💳',c:'v',to:'paiements'}];},
  cols:[{k:'date',l:'Date',t:'date'},{k:'service',l:'Service'},{k:'vehicule',l:'Véhicule'},{k:'detail',l:'Détails'},{k:'statut',l:'Statut',t:'badge'}],
  filters:['service','vehicule','statut'],fields:[]},
 utilisateurs:{title:'Utilisateurs',single:'utilisateur',i:'👥',desc:'Administration des comptes : automobilistes et partenaires.',col:'utilisateurs',dist:'role',dateK:'inscrit',admin:1,
  links:['stats','prestataires','paiements','historique'],
  kpis:function(r){return [
   {l:'Comptes',v:r.length,i:'👥',c:'b'},
   {l:'Automobilistes',v:r.filter(function(x){return x.role==='Automobiliste';}).length,i:'🚗',c:'g'},
   {l:'Partenaires',v:r.filter(function(x){return x.role!=='Automobiliste';}).length,i:'🤝',c:'v',to:'prestataires'},
   {l:'Suspendus',v:r.filter(function(x){return x.statut==='Suspendu';}).length,i:'⛔',c:'r'}];},
  cols:[{k:'nom',l:'Nom'},{k:'telephone',l:'Téléphone'},{k:'email',l:'E-mail'},{k:'role',l:'Rôle'},{k:'statut',l:'Statut',t:'badge'},{k:'inscrit',l:'Inscrit le',t:'date'}],
  filters:['role','statut'],
  fields:[{k:'nom',l:'Nom complet',req:1,full:1},{k:'telephone',l:'Téléphone',req:1},{k:'email',l:'E-mail'},{k:'role',l:'Rôle',t:'select',o:['Automobiliste','Garage','Dépanneur','Assurance']},{k:'statut',l:'Statut',t:'select',o:['Actif','Suspendu']},{k:'inscrit',l:'Date d\'inscription',t:'date',def:'today'}]}
};

/* ---------- Moteur de tableau ---------- */
var ui={};
function getUI(k){return ui[k]||(ui[k]={q:'',f:{},from:'',to:'',page:1,size:6,sk:null,sd:1});}
function rowsOf(c){return c.compute?c.compute():db[c.col];}
function val(r,col){return col.f?col.f(r):r[col.k];}
function colOf(c,k){for(var i=0;i<c.cols.length;i++)if(c.cols[i].k===k)return c.cols[i];return null;}
function cell(r,col){
 var v=val(r,col);
 switch(col.t){
  case 'badge':return badge(v);
  case 'money':return esc(fmtMoney(v));
  case 'date':return esc(fmtDate(v));
  case 'pct':return esc(v)+' %';
  case 'stars':return stars(v);
  default:return esc(v===''||v==null?'—':v);
 }
}
function filtered(key){
 var c=P[key],st=getUI(key),r=rowsOf(c).slice();
 var q=st.q.trim().toLowerCase();
 if(q)r=r.filter(function(x){return c.cols.some(function(col){return String(val(x,col)==null?'':val(x,col)).toLowerCase().indexOf(q)>-1;});});
 Object.keys(st.f).forEach(function(k){
  if(!st.f[k])return;var col=colOf(c,k);if(!col)return;
  r=r.filter(function(x){return String(val(x,col))===st.f[k];});
 });
 if(c.dateK){
  if(st.from)r=r.filter(function(x){return (x[c.dateK]||'')>=st.from;});
  if(st.to)r=r.filter(function(x){return (x[c.dateK]||'')<=st.to;});
 }
 if(st.sk){
  var sc=colOf(c,st.sk);
  if(sc)r.sort(function(a,b){
   var x=val(a,sc),y=val(b,sc);
   var n=typeof x==='number'&&typeof y==='number';
   return (n?x-y:String(x==null?'':x).localeCompare(String(y==null?'':y),'fr'))*st.sd;
  });
 }
 return r;
}
function drawTable(key){
 var c=P[key],st=getUI(key),r=filtered(key);
 var total=r.length,pages=Math.max(1,Math.ceil(total/st.size));
 if(st.page>pages)st.page=pages;if(st.page<1)st.page=1;
 var slice=r.slice((st.page-1)*st.size,st.page*st.size);
 var h='<div class="tw"><table><thead><tr>';
 c.cols.forEach(function(col){
  var arrow=st.sk===col.k?(st.sd===1?' ▲':' ▼'):'';
  h+='<th data-act="sort" data-k="'+col.k+'">'+esc(col.l)+arrow+'</th>';
 });
 if(!c.readonly)h+='<th class="ns ac">Actions</th>';
 h+='</tr></thead><tbody>';
 if(!slice.length)h+='<tr><td class="empty" colspan="'+(c.cols.length+(c.readonly?0:1))+'">Aucun résultat pour ces critères.</td></tr>';
 slice.forEach(function(x){
  h+='<tr>';
  c.cols.forEach(function(col){h+='<td>'+cell(x,col)+'</td>';});
  if(!c.readonly)h+='<td class="ac"><button class="ib" data-act="edit" data-id="'+x.id+'" title="Modifier">✏️</button><button class="ib" data-act="del" data-id="'+x.id+'" title="Supprimer">🗑️</button></td>';
  h+='</tr>';
 });
 h+='</tbody></table></div>';
 $('#tbl').innerHTML=h;
 var from=total?(st.page-1)*st.size+1:0,to=Math.min(total,st.page*st.size);
 var nums=[];
 for(var i=1;i<=pages;i++){
  if(i===1||i===pages||Math.abs(i-st.page)<=1)nums.push(i);
  else if(nums[nums.length-1]!=='…')nums.push('…');
 }
 var p='<div>Affichage <b>'+from+'–'+to+'</b> sur <b>'+total+'</b> résultat(s)</div><div class="pg">';
 p+='<button data-act="page" data-p="'+(st.page-1)+'"'+(st.page<=1?' disabled':'')+'>‹</button>';
 nums.forEach(function(n){p+=n==='…'?'<span>…</span>':'<button data-act="page" data-p="'+n+'" class="'+(n===st.page?'on':'')+'">'+n+'</button>';});
 p+='<button data-act="page" data-p="'+(st.page+1)+'"'+(st.page>=pages?' disabled':'')+'>›</button></div>';
 p+='<div>Lignes par page : <select data-ui="size">';
 [5,6,10,20,50].forEach(function(s){p+='<option value="'+s+'"'+(s===st.size?' selected':'')+'>'+s+'</option>';});
 p+='</select></div>';
 $('#pager').innerHTML=p;
}
var PAL=['#0b8f5a','#2f6fed','#f5a623','#e5484d','#8b5cf6','#06b6d4','#94a3b8'];
function distHTML(c,all){
 var col=colOf(c,c.dist);if(!col||!all.length)return '<p class="hint">Aucune donnée.</p>';
 var cnt={},keys=[];
 all.forEach(function(r){var v=String(val(r,col)||'—');if(!(v in cnt)){cnt[v]=0;keys.push(v);}cnt[v]++;});
 var bar='<div class="stack">',leg='<div class="leg">';
 keys.forEach(function(k,i){
  var col2=PAL[i%PAL.length];
  bar+='<div style="width:'+(cnt[k]*100/all.length)+'%;background:'+col2+'" title="'+esc(k)+'"></div>';
  leg+='<span><i style="background:'+col2+'"></i>'+esc(k)+' ('+cnt[k]+')</span>';
 });
 return bar+'</div>'+leg+'</div>';
}
function kpiHTML(list){
 return '<div class="kpis">'+list.map(function(k){
  var inner='<div class="kic '+k.c+'">'+k.i+'</div><div><b>'+esc(k.v)+'</b><span>'+esc(k.l)+'</span></div>';
  return k.to?'<a class="kpi" href="#/'+k.to+'">'+inner+'</a>':'<div class="kpi">'+inner+'</div>';
 }).join('')+'</div>';
}
function barsHTML(items,fmt){
 if(!items.length)return '<p class="hint">Aucune donnée.</p>';
 var max=Math.max.apply(null,items.map(function(x){return x.v;}))||1;
 return '<div class="bars">'+items.map(function(x){return '<div class="bar"><span>'+esc(x.l)+'</span><div class="t"><div style="width:'+Math.max(3,x.v*100/max)+'%"></div></div><em>'+esc(fmt?fmt(x.v):x.v)+'</em></div>';}).join('')+'</div>';
}
function groupSum(arr,kf,vf){var m={},o=[];arr.forEach(function(x){var k=kf(x);if(!(k in m)){m[k]=0;o.push(k);}m[k]+=vf(x);});return o.map(function(k){return {l:k,v:m[k]};});}

function pageHTML(key){
 var c=P[key],all=rowsOf(c),st=getUI(key);
 var h='<div class="ph"><div><h1>'+c.i+' '+esc(c.title)+'</h1><p>'+esc(c.desc)+'</p></div><div class="pha">'+(c.extra||'')+(c.readonly?'':'<button class="btn" data-act="add">＋ Ajouter</button>')+'</div></div>';
 h+=kpiHTML(c.kpis(all));
 h+='<div class="grid2"><div class="card"><h3>📊 Répartition</h3>'+distHTML(c,all)+'</div><div class="card"><h3>🧭 Accès rapide</h3>'+quick(c.links)+'</div></div>';
 h+='<div class="card"><h3>📋 Liste</h3><div class="tools"><div class="f q"><label>Recherche</label><input data-ui="q" placeholder="Rechercher…" value="'+esc(st.q)+'"></div>';
 c.filters.forEach(function(k){
  var col=colOf(c,k);if(!col)return;
  var vals=[];all.forEach(function(r){var v=String(val(r,col)==null?'':val(r,col));if(v&&vals.indexOf(v)<0)vals.push(v);});
  vals.sort(function(a,b){return a.localeCompare(b,'fr');});
  h+='<div class="f"><label>'+esc(col.l)+'</label><select data-ui="f" data-k="'+k+'"><option value="">Tous</option>'+vals.map(function(v){return '<option value="'+esc(v)+'"'+(st.f[k]===v?' selected':'')+'>'+esc(v)+'</option>';}).join('')+'</select></div>';
 });
 if(c.dateK){
  h+='<div class="f"><label>Du</label><input type="date" data-ui="from" value="'+esc(st.from)+'"></div><div class="f"><label>Au</label><input type="date" data-ui="to" value="'+esc(st.to)+'"></div>';
 }
 h+='<button class="btn ghost" data-act="reset">↺ Réinitialiser</button></div><div id="tbl"></div><div class="pager" id="pager"></div></div>';
 return h;
}

/* ---------- Tableau de bord principal ---------- */
function dashHTML(){
 var paid=db.paiements.filter(function(x){return x.statut==='Payé';});
 var h='<div class="ph"><div><h1>👋 Bienvenue, '+esc(db.profil.prenom)+'</h1><p>Voici le résumé de votre espace AutoSur.sn.</p></div><div class="pha"><button class="btn red" data-act="sosgeo">🆘 SOS Panne</button><a class="btn" href="#/vehicules">🚗 Mes véhicules</a></div></div>';
 h+=kpiHTML([
  {l:'Véhicules',v:db.vehicules.length,i:'🚗',c:'g',to:'vehicules'},
  {l:'Documents',v:db.documents.length,i:'🗂️',c:'b',to:'documents'},
  {l:'Alertes actives',v:db.alertes.filter(function(x){return x.statut==='Active';}).length,i:'🔔',c:'o',to:'alertes'},
  {l:'SOS en cours',v:db.sos.filter(function(x){return x.statut==='En attente'||x.statut==='En cours';}).length,i:'🆘',c:'r',to:'sos'},
  {l:'Total payé',v:fmtMoney(sum(paid,function(x){return x.montant;})),i:'💳',c:'v',to:'paiements'}
 ]);
 h+='<div class="grid2"><div class="card"><h3>💰 Dépenses par service</h3>'+barsHTML(groupSum(paid,function(x){return x.service;},function(x){return x.montant;}),fmtMoney)+'</div>';
 var ech=[];
 db.vehicules.forEach(function(v){var d=daysTo(v.vt);if(d>=0&&d<=60)ech.push({d:d,t:'🔧 Visite technique – '+v.immat,s:fmtDate(v.vt)});});
 db.documents.forEach(function(x){if(!x.expiration)return;var d=daysTo(x.expiration);if(d>=0&&d<=60)ech.push({d:d,t:'🗂️ '+x.nom,s:fmtDate(x.expiration)});});
 db.alertes.forEach(function(a){if(a.statut!=='Active')return;var d=daysTo(a.echeance);if(d>=0&&d<=60)ech.push({d:d,t:'🔔 '+a.message,s:fmtDate(a.echeance)});});
 ech.sort(function(a,b){return a.d-b.d;});
 h+='<div class="card"><h3>⏳ Prochaines échéances (60 jours)</h3><div class="list">'+(ech.slice(0,6).map(function(e){return '<div class="li"><div>'+esc(e.t)+'<small>'+e.s+'</small></div><span class="badge '+(e.d<=15?'br':'bo')+'">J-'+e.d+'</span></div>';}).join('')||'<p class="hint">Aucune échéance proche.</p>')+'</div><div style="margin-top:12px"><a class="chip" href="#/alertes">Voir toutes les alertes →</a></div></div></div>';
 h+='<div class="card"><h3>🧭 Accéder aux modules</h3><div class="tiles">';
 var counts={vehicules:db.vehicules.length,documents:db.documents.length,alertes:db.alertes.length,assurance:db.assurance.length,visites:db.visites.length,demarches:db.demarches.length,sos:db.sos.length,prestataires:db.prestataires.length,paiements:db.paiements.length,historique:P.historique.compute().length,profil:'',stats:'',utilisateurs:db.utilisateurs.length};
 NAV.forEach(function(n){
  if(n.k==='dashboard')return;if(n.admin&&session.role!=='admin')return;
  h+='<a class="tile" href="#/'+n.k+'"><i>'+n.i+'</i><b>'+esc(n.l)+'</b><small>'+(counts[n.k]!==''&&counts[n.k]!=null?counts[n.k]+' élément(s)':'Ouvrir')+'</small></a>';
 });
 h+='</div></div>';
 var hist=P.historique.compute().slice(0,5);
 h+='<div class="card"><h3>🕘 Activité récente</h3><div class="list">'+hist.map(function(x){return '<div class="li"><div>'+esc(x.service)+' – '+esc(x.detail)+'<small>'+fmtDate(x.date)+' · '+esc(x.vehicule)+'</small></div>'+badge(x.statut)+'</div>';}).join('')+'</div><div style="margin-top:12px"><a class="chip" href="#/historique">Voir tout l\'historique →</a></div></div>';
 return h;
}

/* ---------- Statistiques (admin) ---------- */
function statsHTML(){
 var paid=db.paiements.filter(function(x){return x.statut==='Payé';});
 var souscrits=db.assurance.filter(function(x){return x.statut==='Souscrit';});
 var comm=Math.round(sum(souscrits,function(x){return x.prime*x.taux/100;}));
 var vt=sum(db.visites.filter(function(x){return x.statut==='Effectué';}),function(x){return x.frais;});
 var h='<div class="ph"><div><h1>📊 Statistiques</h1><p>Vue d\'ensemble pour l\'administration AutoSur.sn.</p></div></div>';
 h+=kpiHTML([
  {l:'Utilisateurs',v:db.utilisateurs.length,i:'👥',c:'b',to:'utilisateurs'},
  {l:'Partenaires validés',v:db.prestataires.filter(function(x){return x.statut==='Validé';}).length,i:'🤝',c:'g',to:'prestataires'},
  {l:'Commissions assurance',v:fmtMoney(comm),i:'📈',c:'v',to:'assurance'},
  {l:'Facilitation visites techniques',v:fmtMoney(vt),i:'🔧',c:'o',to:'visites'},
  {l:'Volume de transactions',v:fmtMoney(sum(paid,function(x){return x.montant;})),i:'💳',c:'r',to:'paiements'}
 ]);
 h+='<div class="grid2"><div class="card"><h3>💳 Volume par moyen de paiement</h3>'+barsHTML(groupSum(paid,function(x){return x.moyen;},function(x){return x.montant;}),fmtMoney)+'</div>';
 h+='<div class="card"><h3>👥 Comptes par rôle</h3>'+barsHTML(groupSum(db.utilisateurs,function(x){return x.role;},function(){return 1;}))+'</div></div>';
 h+='<div class="grid2"><div class="card"><h3>🆘 SOS par statut</h3>'+barsHTML(groupSum(db.sos,function(x){return x.statut;},function(){return 1;}))+'</div>';
 h+='<div class="card"><h3>🧭 Accès rapide</h3>'+quick(['utilisateurs','prestataires','paiements','assurance','visites','sos','historique'])+'</div></div>';
 return h;
}

/* ---------- Profil ---------- */
function profilHTML(){
 var p=db.profil;
 var h='<div class="ph"><div><h1>👤 Mon profil</h1><p>Vos informations personnelles et la sécurité de votre compte.</p></div></div>';
 h+=kpiHTML([
  {l:'Véhicules',v:db.vehicules.length,i:'🚗',c:'g',to:'vehicules'},
  {l:'Documents',v:db.documents.length,i:'🗂️',c:'b',to:'documents'},
  {l:'Double authentification',v:p.fa2?'Activée':'Désactivée',i:'🔐',c:p.fa2?'g':'o'},
  {l:'Paiements',v:db.paiements.length,i:'💳',c:'v',to:'paiements'}
 ]);
 h+='<div class="grid2"><div class="card"><h3>✏️ Informations</h3><form id="pf" novalidate><div class="fg">';
 [['prenom','Prénom'],['nom','Nom'],['telephone','Téléphone'],['email','E-mail']].forEach(function(f){h+='<div><label>'+f[1]+'</label><input name="'+f[0]+'" value="'+esc(p[f[0]])+'"></div>';});
 h+='<div class="full"><label>Adresse</label><input name="adresse" value="'+esc(p.adresse)+'"></div></div>';
 h+='<label class="sw"><input type="checkbox" name="fa2"'+(p.fa2?' checked':'')+'> Activer l\'authentification renforcée (2FA)</label>';
 h+='<div class="mf"><button class="btn" type="submit">Enregistrer</button></div></form></div>';
 h+='<div class="card"><h3>🧭 Accès rapide</h3>'+quick(['vehicules','documents','alertes','paiements','historique'])+'<h3 style="margin-top:22px">🧪 Données de démonstration</h3><p class="hint" style="margin-bottom:10px">Toutes vos données sont enregistrées dans ce navigateur (localStorage).</p><button class="btn ghost" data-act="resetdb">↺ Réinitialiser les données</button></div></div>';
 return h;
}

/* ---------- Formulaires ---------- */
function fieldHTML(f,row){
 var v=row[f.k];
 if(v==null||v===''){
  if(f.def==='today')v=iso(0);
  else if(f.defv!=null&&String(f.defv).indexOf('auto:')===0){var pre=f.defv.slice(5);var nb=0;var arr=db[(P[curKey]||{}).col]||[];arr.forEach(function(r){var m=String(r[f.k]||'').replace(/\D/g,'');if(m)nb=Math.max(nb,parseInt(m,10)||0);});v=pre+String(nb+1).padStart(4,'0');}
  else if(f.defv!=null)v=f.defv;
  else v='';
 }
 var inp='';
 var t=f.t||'text';
 if(t==='select'||t==='vehicle'||t==='depanneur'){
  var opts=t==='vehicle'?db.vehicules.map(function(x){return x.immat;}):t==='depanneur'?['—'].concat(db.prestataires.filter(function(x){return x.type==='Dépanneur';}).map(function(x){return x.nom;})):f.o.slice();
  if(v&&opts.indexOf(v)<0)opts.push(v);
  inp='<select name="'+f.k+'">'+opts.map(function(o){return '<option value="'+esc(o)+'"'+(String(o)===String(v)?' selected':'')+'>'+esc(o)+'</option>';}).join('')+'</select>';
 }else if(t==='file'){
  inp='<input type="file" name="'+f.k+'" accept=".pdf,.jpg,.jpeg,.png">'+(v?'<div class="hint">Fichier actuel : '+esc(v)+'</div>':'');
 }else{
  inp='<input name="'+f.k+'" type="'+(t==='number'?'number':t==='date'?'date':'text')+'" value="'+esc(v)+'"'+(f.ph?' placeholder="'+esc(f.ph)+'"':'')+(f.min!=null?' min="'+f.min+'"':'')+(f.max!=null?' max="'+f.max+'"':'')+(t==='number'?' step="any"':'')+'>';
 }
 return '<div class="'+(f.full?'full':'')+'"><label>'+esc(f.l)+(f.req?' *':'')+'</label>'+inp+'</div>';
}
function openForm(key,id,preset){
 var c=P[key];
 var row=id?(db[c.col].filter(function(r){return r.id===id;})[0]||{}):Object.assign({},preset||{});
 $('#modal').innerHTML='<div class="mbox"><div class="mh"><h3>'+(id?'Modifier':'Ajouter')+' – '+esc(c.single)+'</h3><button class="x" data-act="mclose">✕</button></div><form id="mf" data-key="'+key+'" data-id="'+(id||'')+'" novalidate><div class="fg">'+c.fields.map(function(f){return fieldHTML(f,row);}).join('')+'</div><div class="mf"><button type="button" class="btn ghost" data-act="mclose">Annuler</button><button class="btn" type="submit">Enregistrer</button></div></form></div>';
 $('#modal').classList.remove('hidden');
}
function closeModal(){$('#modal').classList.add('hidden');$('#modal').innerHTML='';}

/* ---------- Routage ---------- */
var curKey='dashboard';
function buildSide(){
 var h='<div class="brand">Auto<span>Sur</span>.sn</div>';
 NAV.forEach(function(n){
  if(n.admin&&session.role!=='admin')return;
  if(n.g)h+='<div class="sg">'+esc(n.g)+'</div>';
  h+='<a class="nl'+(n.k===curKey?' on':'')+'" href="#/'+n.k+'"><i>'+n.i+'</i>'+esc(n.l)+'</a>';
 });
 $('#side').innerHTML=h;
}
function refreshBell(){$('#bellN').textContent=db.alertes.filter(function(a){return a.statut==='Active';}).length;}
function route(){
 if(!session){$('#login').classList.remove('hidden');$('#app').classList.add('hidden');return;}
 $('#login').classList.add('hidden');$('#app').classList.remove('hidden');
 var k=location.hash.replace(/^#\/?/,'')||'dashboard';
 var n=navOf(k);
 if(!n||(n.admin&&session.role!=='admin')){k='dashboard';n=navOf(k);}
 curKey=k;
 buildSide();refreshBell();
 var nm=db.profil.prenom+' '+db.profil.nom;
 $('#uname').textContent=nm;$('#uav').textContent=(db.profil.prenom||'A').charAt(0).toUpperCase();
 $('#urole').textContent=session.role==='admin'?'Administrateur':'Automobiliste';
 $('#crumb').textContent=n.i+' '+n.l;
 document.title=n.l+' – AutoSur.sn';
 var html;
 if(k==='dashboard')html=dashHTML();
 else if(k==='stats')html=statsHTML();
 else if(k==='profil')html=profilHTML();
 else html=pageHTML(k);
 $('#view').innerHTML=html;
 if(P[k])drawTable(k);
 window.scrollTo(0,0);
 $('#side').classList.remove('open');
}
window.addEventListener('hashchange',route);

/* ---------- Actions ---------- */
function genAlerts(){
 var added=0;
 function add(type,msg,date,canal){
  var exists=db.alertes.some(function(a){return a.message===msg;});
  if(!exists){db.alertes.push({id:uid(),type:type,message:msg,echeance:date,canal:canal,statut:'Active'});added++;}
 }
 db.vehicules.forEach(function(v){var d=daysTo(v.vt);if(d>=0&&d<=30)add('Visite technique','Visite technique à prévoir : '+v.immat,v.vt,'SMS');if(v.assurance==='Expirée')add('Assurance','Assurance expirée : '+v.immat,iso(0),'Push');});
 db.documents.forEach(function(x){if(!x.expiration)return;var d=daysTo(x.expiration);if(d>=0&&d<=30)add('Document','Document bientôt expiré : '+x.nom,x.expiration,'E-mail');});
 save();return added;
}
function startSOS(){
 function go(lieu){openForm('sos',null,{lieu:lieu||'',statut:'En attente'});if(location.hash!=='#/sos'){}}
 if(navigator.geolocation){
  toast('Localisation en cours…');
  navigator.geolocation.getCurrentPosition(function(pos){
   go('GPS : '+pos.coords.latitude.toFixed(5)+', '+pos.coords.longitude.toFixed(5));
  },function(){toast('Localisation indisponible : saisissez votre position.',true);go('');},{timeout:8000});
 }else go('');
}
var otpCode=null;
function validId(v){var s=v.replace(/[\s.\-]/g,'');return /^(\+221|00221)?7[0678]\d{7}$/.test(s)||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);}

document.addEventListener('click',function(e){
 var el=e.target.closest('[data-act]');if(!el)return;
 var a=el.getAttribute('data-act'),id=el.getAttribute('data-id');
 if(a==='menu'){$('#side').classList.toggle('open');}
 else if(a==='logout'){session=null;try{localStorage.removeItem(SKEY);}catch(x){}otpCode=null;$('#otpbox').classList.add('hidden');$('#lotp').value='';location.hash='';route();}
 else if(a==='otp'){
  var v=$('#lid').value.trim();
  if(!validId(v)){$('#lid').classList.add('err');toast('Numéro (77/78/76/70/75) ou e-mail invalide.',true);return;}
  $('#lid').classList.remove('err');otpCode='123456';$('#otpbox').classList.remove('hidden');$('#lotp').focus();
  toast('Code OTP (démo) : 123456');
 }
 else if(a==='add'){openForm(curKey);}
 else if(a==='edit'){openForm(curKey,id);}
 else if(a==='del'){
  var c=P[curKey];
  if(window.confirm('Supprimer cet élément ?')){db[c.col]=db[c.col].filter(function(r){return r.id!==id;});save();toast('Élément supprimé.');route();}
 }
 else if(a==='page'){var st=getUI(curKey);st.page=parseInt(el.getAttribute('data-p'),10)||1;drawTable(curKey);}
 else if(a==='sort'){var s=getUI(curKey),k=el.getAttribute('data-k');if(s.sk===k)s.sd=-s.sd;else{s.sk=k;s.sd=1;}drawTable(curKey);}
 else if(a==='reset'){delete ui[curKey];route();}
 else if(a==='mclose'){closeModal();}
 else if(a==='gen'){var n=genAlerts();toast(n+' nouvelle(s) alerte(s) générée(s).');route();}
 else if(a==='sosgeo'){startSOS();}
 else if(a==='resetdb'){if(window.confirm('Réinitialiser toutes les données de démonstration ?')){db=seed();save();toast('Données réinitialisées.');route();}}
});
$('#modal').addEventListener('mousedown',function(e){if(e.target===$('#modal'))closeModal();});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeModal();});

document.addEventListener('input',function(e){
 var el=e.target;if(el.getAttribute('data-ui')==='q'){var st=getUI(curKey);st.q=el.value;st.page=1;drawTable(curKey);}
});
document.addEventListener('change',function(e){
 var el=e.target,u=el.getAttribute('data-ui');if(!u)return;
 var st=getUI(curKey);
 if(u==='f'){st.f[el.getAttribute('data-k')]=el.value;st.page=1;}
 else if(u==='from'){st.from=el.value;st.page=1;}
 else if(u==='to'){st.to=el.value;st.page=1;}
 else if(u==='size'){st.size=parseInt(el.value,10)||6;st.page=1;}
 else return;
 drawTable(curKey);
});

document.addEventListener('submit',function(e){
 var f=e.target;e.preventDefault();
 if(f.id==='lf'){
  var v=$('#lid').value.trim();
  if(!validId(v)){$('#lid').classList.add('err');toast('Identifiant invalide.',true);return;}
  if(!otpCode){toast('Demandez d\'abord le code OTP.',true);return;}
  if($('#lotp').value.trim()!==otpCode){$('#lotp').classList.add('err');toast('Code OTP incorrect.',true);return;}
  session={id:v,role:$('#lrole').value};
  try{localStorage.setItem(SKEY,JSON.stringify(session));}catch(x){}
  $('#lotp').classList.remove('err');location.hash='#/dashboard';route();toast('Bienvenue sur AutoSur.sn !');
 }
 else if(f.id==='pf'){
  var fd=new FormData(f);
  db.profil={prenom:String(fd.get('prenom')||'').trim(),nom:String(fd.get('nom')||'').trim(),telephone:String(fd.get('telephone')||'').trim(),email:String(fd.get('email')||'').trim(),adresse:String(fd.get('adresse')||'').trim(),fa2:!!fd.get('fa2')};
  if(!db.profil.prenom||!db.profil.nom){toast('Prénom et nom obligatoires.',true);return;}
  save();toast('Profil enregistré.');route();
 }
 else if(f.id==='mf'){
  var key=f.getAttribute('data-key'),id=f.getAttribute('data-id'),c=P[key],data={},bad=null;
  var fd2=new FormData(f);
  var old=id?db[c.col].filter(function(r){return r.id===id;})[0]:null;
  Array.prototype.forEach.call(f.querySelectorAll('.err'),function(x){x.classList.remove('err');});
  c.fields.forEach(function(fl){
   if(bad)return;
   var input=f.querySelector('[name="'+fl.k+'"]');
   var v=fd2.get(fl.k);
   if(fl.t==='file'){
    var fl2=input.files&&input.files[0];
    if(fl2){if(!/\.(pdf|jpe?g|png)$/i.test(fl2.name)){bad=[input,'Format non autorisé (PDF, JPG ou PNG).'];return;}v=fl2.name;}
    else v=old?old[fl.k]:'';
   }else v=String(v==null?'':v).trim();
   if(fl.req&&!v){bad=[input,'Champ obligatoire : '+fl.l];return;}
   if(fl.t==='number'&&v!==''){
    var n=Number(v);
    if(isNaN(n)){bad=[input,'Valeur numérique invalide : '+fl.l];return;}
    if(fl.min!=null&&n<fl.min){bad=[input,fl.l+' : minimum '+fl.min];return;}
    if(fl.max!=null&&n>fl.max){bad=[input,fl.l+' : maximum '+fl.max];return;}
    v=n;
   }
   data[fl.k]=v;
  });
  if(bad){bad[0].classList.add('err');toast(bad[1],true);return;}
  if(id){Object.assign(old,data);}
  else{data.id=uid();db[c.col].push(data);}
  save();closeModal();
  if(location.hash!=='#/'+key){location.hash='#/'+key;}else route();
  toast(id?'Modifications enregistrées.':'Élément ajouté.');
 }
});

/* ---------- Démarrage ---------- */
route();
})();
