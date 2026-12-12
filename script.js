"use strict";
var SUITS=[{s:"\u2660",red:false},{s:"\u2665",red:true},{s:"\u2666",red:true},{s:"\u2663",red:false}];
var RANKS=["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
var balance=Number(localStorage.getItem("tousi151bal")||1000);
var stats={w:Number(localStorage.getItem("tousi151w")||0),l:Number(localStorage.getItem("tousi151l")||0)};
var bet=0,deck=[],player=[],dealer=[],playing=false,holeHidden=true;
function el(id){return document.getElementById(id)}
function save(){localStorage.setItem("tousi151bal",String(balance));localStorage.setItem("tousi151w",String(stats.w));localStorage.setItem("tousi151l",String(stats.l))}
function buildDeck(){
  deck=[];
  for(var d=0;d<4;d++)SUITS.forEach(function(suit){RANKS.forEach(function(r){deck.push({rank:r,suit:suit.s,red:suit.red})})});
  for(var i=deck.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=deck[i];deck[i]=deck[j];deck[j]=t}
}
function value(hand){
  var total=0,aces=0;
  hand.forEach(function(c){
    if(c.rank==="A"){aces++;total+=11}
    else if("JQK".indexOf(c.rank)>=0)total+=10;
    else total+=Number(c.rank);
  });
  while(total>21&&aces>0){total-=10;aces--}
  return total;
}
function isBlackjack(hand){return hand.length===2&&value(hand)===21}
function render(){
  el("balance").textContent=balance;el("bet").textContent=bet;
  el("wins").textContent=stats.w;el("losses").textContent=stats.l;
  function handHtml(hand,hideSecond){
    return hand.map(function(c,i){
      if(hideSecond&&i===1)return '<div class="card back" aria-label="hidden card"></div>';
      return '<div class="card'+(c.red?" red":"")+'">'+c.rank+'<span class="suit">'+c.suit+"</span></div>";
    }).join("");
  }
  el("dealerHand").innerHTML=handHtml(dealer,holeHidden);
  el("playerHand").innerHTML=handHtml(player,false);
  el("dealerScore").textContent=dealer.length?(holeHidden?value([dealer[0]])+" + ?":value(dealer)):"";
  el("playerScore").textContent=player.length?value(player):"";
  el("dealBtn").disabled=playing||bet<=0;
  el("hitBtn").disabled=!playing;el("standBtn").disabled=!playing;
  el("doubleBtn").disabled=!playing||player.length!==2||balance<bet;
  Array.prototype.forEach.call(el("chips").children,function(ch){ch.disabled=playing});
}
function settle(text,payout,win){
  balance+=payout;
  if(win===true)stats.w++;else if(win===false)stats.l++;
  bet=0;playing=false;holeHidden=false;save();
  el("msg").textContent=text+(balance<=0?" You are out of chips - reset the bankroll to play again.":" Place your bet for the next hand.");
  render();
}
function dealerPlay(){
  holeHidden=false;
  while(value(dealer)<17)dealer.push(deck.pop());
  var pv=value(player),dv=value(dealer);
  if(dv>21)settle("Dealer busts with "+dv+". You win "+(bet*2)+" chips.",bet*2,true);
  else if(pv>dv)settle("You win "+pv+" to "+dv+". Payout "+(bet*2)+" chips.",bet*2,true);
  else if(pv<dv)settle("Dealer wins "+dv+" to "+pv+".",0,false);
  else settle("Push at "+pv+". Your bet is returned.",bet,null);
}
el("chips").addEventListener("click",function(e){
  var amt=Number(e.target.dataset&&e.target.dataset.bet);
  if(!amt||playing)return;
  if(balance<amt){el("msg").textContent="Not enough balance for a "+amt+" chip bet.";return}
  balance-=amt;bet+=amt;save();
  el("msg").textContent="Bet placed: "+bet+" chips. Press Deal.";
  render();
});
el("dealBtn").onclick=function(){
  if(bet<=0){el("msg").textContent="Place a bet first.";return}
  if(deck.length<60)buildDeck();
  player=[deck.pop(),deck.pop()];dealer=[deck.pop(),deck.pop()];
  playing=true;holeHidden=true;
  var pb=isBlackjack(player),db=isBlackjack(dealer);
  if(pb&&db){render();settle("Both blackjack. Push.",bet,null);return}
  if(pb){render();settle("Blackjack! Pays 3:2 - you receive "+(bet+Math.floor(bet*1.5))+" chips.",bet+Math.floor(bet*1.5),true);return}
  if(db){render();settle("Dealer has blackjack. You lose.",0,false);return}
  el("msg").textContent="Your move: Hit, Stand, or Double.";
  render();
};
el("hitBtn").onclick=function(){
  if(!playing)return;
  player.push(deck.pop());
  if(value(player)>21){render();settle("Bust with "+value(player)+". You lose "+bet+" chips.",0,false);return}
  if(value(player)===21){render();dealerPlay();return}
  render();
};
el("standBtn").onclick=function(){if(playing)dealerPlay()};
el("doubleBtn").onclick=function(){
  if(!playing||player.length!==2||balance<bet)return;
  balance-=bet;bet*=2;save();
  player.push(deck.pop());
  if(value(player)>21){render();settle("Bust with "+value(player)+" after doubling. You lose "+bet+" chips.",0,false);return}
  render();dealerPlay();
};
el("resetBtn").onclick=function(){
  if(playing){el("msg").textContent="Finish the current hand first.";return}
  balance=1000;bet=0;stats={w:0,l:0};player=[];dealer=[];save();
  el("msg").textContent="Bankroll reset to 1000 chips. Place your bet.";
  render();
};
buildDeck();
el("msg").textContent="Place your bet with the chips, then press Deal.";
render();
