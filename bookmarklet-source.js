// track stockmarket, and other data into a copyable string for external usage
var Stockmarket = function(clicked){

	// 1e+57 is Octodecillion
	var ScaleFactor=1e+57;
	// this corrects a multiplication issue I see to align with the UI
	var factor2=(Game.cookiesPsRawHighest/Game.cookiesPsRaw)*Game.cookiesPsRaw/ScaleFactor;
	// add in current cookies
	var tmpWrinklerAverage = WrinklerAverage(ScaleFactor);

	var wrinklers = {
		// add in Golden total separately
		'total':(tmpWrinklerAverage[0]*tmpWrinklerAverage[1])+(tmpWrinklerAverage[2]*tmpWrinklerAverage[3]),
		'maxScaled':(tmpWrinklerAverage[0]*tmpWrinklerAverage[1]*1.21)+(tmpWrinklerAverage[2]*tmpWrinklerAverage[3])*1.21
	};

	// build the stats & HTML
	var stats = StockmarketStats(ScaleFactor,factor2,wrinklers);	

	
	// make the Stock values ready for export
	var xTestingString = stats.stats.join(',');
	// make the string ready for exporting
	xTestingString = [Game.cookies/ScaleFactor,tmpWrinklerAverage[0],tmpWrinklerAverage[1],Game.cookiesPs*0.4/ScaleFactor,Game.cookiesEarned/ScaleFactor,xTestingString,tmpWrinklerAverage[2],tmpWrinklerAverage[3]].join('|');

	// build (if needed) the box for the stats
	if(!document.getElementById('xTestingStockMarket')){
		xTestingStockMarket = document.createElement('div');
		xTestingStockMarket.id='xTestingStockMarket';
		// positioning to avoid being near scrollbars if zoomed in/out
		// background colour of blue is simply because it stands out
		xTestingStockMarket.style="position:absolute;bottom:15px;left:15px;border:1px solid red;z-index:1000000000000;padding:4px;background-color:blue";
		document.body.appendChild(xTestingStockMarket);
	}



	// get a reference to the built object
	xTestingStockMarket = document.getElementById('xTestingStockMarket');


	var onclickString = '<div><a href="#" onclick="Stockmarket(true);return false;">Copy updated values</a>  | Sell <a href="#" onclick="StockmarketSellAbove(0);return false;">all stock</a>, Above: <a href="#" onclick="StockmarketSellAbove(9.99);return false;">10</a>, <a href="#" onclick="StockmarketSellAbove(49.99);return false;">50</a>, <a href="#" onclick="StockmarketSellAbove(99.99);return false;">100</a>, <a href="#" onclick="StockmarketSellAbove(149.99);return false;">150</a> | <a href="StockmarketSellAbove(10,true);return false;" style="color:red;">Red above 10</a>| <a href="#" onclick="StockmarketBuyBelow(10);return false;">BUY all below 10</a> <br/></div>'+stats.html;


	xTestingStockMarket.innerHTML = onclickString;

	// permit copying data to the clipboard if the browser has noticed the click
	if(clicked == true){navigator.clipboard.writeText(xTestingString);}

	// update tickers across the stockmarket object
	var tmpElem,tmpTicker,idx,create=false;
	var keep = {};
	// console.log(stats.change);
	for(a=0;a<stats.change.length;a++){
		create=false;
		idx = stats.change[a][0];
		// log those to not remove
		keep['index'+idx] = true;
		tmpElem = stockGetEl('bankGood-'+idx);
		tmpTicker = stockGetEl('Stockmarket-'+idx);
		
		// need to make this work
		if(tmpElem && !tmpTicker){
			create=true;
			tmpTicker = document.createElement('div');
			tmpTicker.id = 'Stockmarket-'+idx;
		}
		tmpTicker.innerText = stats.change[a][1].toFixed(2);
		if(create===true){
			tmpElem.appendChild(tmpTicker);
		}
		// change in value
		if(stats.change[a][1]<0){
			tmpTicker.style.backgroundColor='red';
		}
		else{
			tmpTicker.style.backgroundColor='green';
		}
	}

	// remove extra ones after selling
	for(i=0;i<=20;i++){
		tmpTicker = stockGetEl('Stockmarket-'+i);
		if(!keep.hasOwnProperty('index'+i) && tmpTicker){
			tmpTicker.remove();
		}

	}

};

// get Wrinkler Average information and total numbers
var WrinklerAverage = function(ScaleFactor){
	var WrinklerCount = 0;
	var WrinklerTotal = 0;
	var GoldenCount=0;
	var GoldenTotal=0;
	for (var i in Game.wrinklers){
		if(!Game.wrinklers.hasOwnProperty(i)){continue;}
		if(Game.wrinklers[i].type===1 && Game.wrinklers[i].sucked>0){
			GoldenCount++;
			GoldenTotal += Game.wrinklers[i].sucked;
		}
		else if(Game.wrinklers[i].sucked>0){
			WrinklerCount++;
			WrinklerTotal += Game.wrinklers[i].sucked;
		}
	}
	// don't return NaN
	if(WrinklerCount==0){return [0,0];}
	var GoldenScaled = (GoldenCount>0)? GoldenTotal/GoldenCount/ScaleFactor:0;
	return ([WrinklerTotal/WrinklerCount/ScaleFactor,WrinklerCount,GoldenScaled,GoldenCount]);
};

// condensed function to allow selling based on an arbitrary number
var StockmarketSellAbove = function(above,sellFallingStock){
	if(!sellFallingStock){sellFallingStock=false;}
	if(sellFallingStock==true){
		console.log('selling falling stock above $'+above);
	}
	var currentEl;
	for(var i=0;i<21;i++){
		valEl = stockGetEl('bankGood-'+i+'-val').innerText.replace(/\$/,'');
		clickEl = stockGetEl('bankGood-'+i+'_-All');
		// nothing to click on.  nothing to determine
		if(!clickEl){continue;}
		// click if the value is below 10
		if(sellFallingStock==false && valEl+0>above){clickEl.click();}
//			if(sellFallingStock==true){} && valEl+0>above){clickEl.click();}
	}
};

// buy below a value.  Useful for automatic buying below a value
var StockmarketBuyBelow = function(below){
	Stockmarket();

	var currentEl;
	for(var i=0;i<21;i++){
		clickEl = stockGetEl('bankGood-'+i+'_Max');
		// nothing to click on.  nothing to determine
		if(!clickEl){continue;}
		valEl = stockGetEl('bankGood-'+i+'-val').innerText.replace(/\$/,'');
		// click if the value is below 10
		if(Math.floor(valEl)+0<below){clickEl.click();}
	}
	// update totals
	Stockmarket();
	FortuneClicker();
};

var FortuneClicker = function(){

	var tmp = stockGetEl('commentsText1');
	if(tmp && tmp.innerHTML && tmp.innerHTML.toString().match(/fortune/)){
		console.log('FORTUNE!!!!');
		tmp.click();
	}
}

var StockmarketStats = function(ScaleFactor,factor2,wrinklers){
	
	// variables ready for use
	var xTestingStockMarket = {},tmpString = '',tmpTotal = 0,StockTotal=0,origPurchaseAmount=0;	
	// object for stock market
	  // nothing to do if not doable
  if(!window.Game || !Game.Objects || ! Game.Objects.Bank || ! Game.Objects.Bank.minigame || ! Game.Objects.Bank.minigame.goods){xTesting = {};}
	else{var xTesting=Game.Objects.Bank.minigame.goods;}
	// total stock market, Stock Stats
	var ret = {'stats':[],'html':'','profit':[],'loss':[],change:[]};
	var timeNextGrimoire = GrimoireAutoClickConjure();

	// search for stock market information
	// because the "++" happens immediately
	var j=-1;
	for(var i in xTesting){
		j++;		
		if(!xTesting.hasOwnProperty(i)){continue;}

		// SUM up the total for UI ticker
		tmpTotal = (xTesting[i].stock*xTesting[i].val*factor2); 
		StockTotal += tmpTotal;

		// to determine any overall profit, if exists
		origPurchaseAmount += tmpTotal/xTesting[i].val*xTesting[i].prev;

		// add the stock info for exporting
		ret.stats.push((xTesting[i].stock*xTesting[i].val*factor2).toFixed(2));

		// care only about stocks 'owned' in the game for profit/loss
		if(xTesting[i].stock>0){
			ret.change.push([j,(xTesting[i].stock*(xTesting[i].val-xTesting[i].prev)*factor2),xTesting[i].symbol]);

			if(xTesting[i].val<5 && xTesting[i].prev<5){continue;}
			// log profit/loss
			if(xTesting[i].val<xTesting[i].prev){
				ret.loss.push(xTesting[i].symbol+' (<span style="color:red;font-weight:bold;">-'+formatNumber((1-xTesting[i].val/xTesting[i].prev)*100)+'</span>)%');
			}
			else{
				ret.profit.push(xTesting[i].symbol);
			}
		}

	}
	ret.html = '<div style="margin-top:0.5em">Stocks: '+formatNumber(StockTotal)+' ('+formatNumber((StockTotal)-(origPurchaseAmount))+' | '+formatNumber((StockTotal)/(origPurchaseAmount)*100-100)+'%), Wrinklers:'+formatNumber(wrinklers.total)+' (Max: '+formatNumber(wrinklers.maxScaled)+'), Cookies '+formatNumber((Game.cookies)/ScaleFactor)+' =&gt; Total: '+formatNumber((Game.cookies)/ScaleFactor+wrinklers.maxScaled+StockTotal)+' | '+timeNextGrimoire+'</div>';
	if(ret.loss.length>0){ret.html +='<div style="margin-top:0.5em">Loss: '+ret.loss.join(', ')+'</div>';}

	return ret;
};

var formatNumber = function(num){
	return num.toLocaleString(
	  'en-US',{
		minimumFractionDigits: 1,
		maximumFractionDigits: 1,
	  }
	);
}

// currently not smart enough to know if we've got a clot running
var GrimoireAutoClickConjure = function(){
	// this scale factor is simply because the GrimoireRate is otherwise wrong
	// no idea why this needs to be compensated for
	var ScaleFactor = 29;  
	var Grimoire = Game.ObjectsById[7].minigame;
	if(!Grimoire){return;}
	if(!Grimoire.hasOwnProperty('magicM')){return '';}
	var grimoireMax = Grimoire.magicM;
	var grimoireMin = Grimoire.magic;
	var grimoireRate = Grimoire.magicPS;
	var timeToNextAutoGrimoire = 0;
	if(grimoireRate>0){
		timeToNextAutoGrimoire = Math.round((grimoireMax-grimoireMin-5)/grimoireRate/60/ScaleFactor,1)+' mins';
	}
	if(grimoireMax-grimoireMin <5){
		document.getElementById('grimoireSpell0').click();
	}
	return timeToNextAutoGrimoire;
}

var StoreAutoClicker = function(){
	var storebutton = stockGetEl('storeBuyAllButton');
	if(storebutton && storebutton.click){
		storebutton.click();
	}
}

var FortuneClicker = function(){

	var tmp = stockGetEl('commentsText1');
	if(tmp && tmp.innerHTML && tmp.innerHTML.toString().match(/fortune/)){
		// console.log('FORTUNE!!!!');
		tmp.click();
	}
};

BuySpecials = function(){
	if(stockGetEl('specialPopup')){
		if(document.querySelector('#specialPopup .optionBox a')){document.querySelector('#specialPopup .optionBox a').click();}
	}
}

// this only changes every minute
var stockTracker = function(){
	if(!window.stockTrackerActionMin){
		window.stockTrackerActionMin = 3;
	}
  // nothing to do if not doable
  if(!window.Game || !Game.Objects || ! Game.Objects.Bank || ! Game.Objects.Bank.minigame || ! Game.Objects.Bank.minigame.goods){return;}

  var actionMiminum = window.stockTrackerActionMin;
  var prev;
  // store a number
  var trend = 0;
  var idx=0,price,amount;
  var j,totalvalues;
  var totalPerStock = 0;

  // got stock data- need to analyse
  // console.log(new Date()+': attempting analysis');
  // object for stock market

  var xTesting=Game.Objects.Bank.minigame.goods;
  for(var i in xTesting){
  	trend = 0;
    if(!xTesting.hasOwnProperty(i)){continue;}
    // console.log(`checking ${i} (${xTesting[i].symbol})`);

	  totalvalues = xTesting[i].vals.length;
	
	  // 1 is not a trend...
	  if(totalvalues===1 || totalvalues<actionMiminum){
		  // console.log(`  - setting initial values for ${i} <-- total value = ${totalvalues}`);
      continue;
    }	
	
    trend = 0;
    prev='';
    // iterate over what we've seen and see if last 5 (minimum) are up/down and buy/sell accordingly
    for(j=0;j<=totalvalues-1;j++){
    	// got enough data
    	if(j>actionMiminum){continue;}
      // initial value in data
      if(prev === ''){

      	prev=xTesting[i].vals[j];
      	continue;
      }

      // console.log(` ${xTesting[i].symbol},${prev.toFixed(2)} => ${xTesting[i].vals[j].toFixed(2)}.  Trend (pre-calc): ${trend}`);

      // log trend for buying/selling
      // working backwards.  values increasing are actually downwards data in forward
      if(xTesting[i].vals[j]>prev){
      	trend--;
     	}
     	// working backwards this is stock going up
      else if(xTesting[i].vals[j]<prev){
      	trend++;
      }
      // console.log(` ${xTesting[i].symbol},${prev.toFixed(2)} => ${xTesting[i].vals[j].toFixed(2)}.  Trend (post-calc): ${trend}`);
      // store current value for next iteration
     	prev=xTesting[i].vals[j];
		}
 			// console.log(xTesting[i]);

		// console.log(`Ticker:  ${xTesting[i].symbol}, trend: ${trend}, ABS(trend):${Math.abs(trend)},ABS(trend)>=actionMiminum:${Math.abs(trend)>=actionMiminum}, actionMiminum: ${actionMiminum}`);
 		// console.log(`buying/selling is neutered ${trend}`);	
 		// console.log(xTesting[i].vals);
 		// continue;	
		price = stockGetEl('bankGood-'+idx+'-val').innerText.replace(/\$/,'');
		amount = xTesting[i].stock;
		// console.log(`   - Building: ${[i÷]} trend: ${trend} vs ${actionMiminum}.  Amount ${amount}`);
		if(trend != 0 && Math.abs(trend)>=actionMiminum){
      // console.log(`  action? item:  ${i} (${xTesting[i].symbol}), trend: ${trend}, minimumaction: ${actionMiminum}`);

				// buy all
				if(trend>0 && amount===0){
					// console.log(`  - buying New: ${i} (${xTesting[i].symbol}) - bankGood-${idx}_Max -- trend: ${trend}`);
					stockGetEl('bankGood-'+idx+'_Max').click();

				}
				// try buying anyway
				if(trend>0 && amount>0){
					// console.log(`  - buying more?: ${i} (${xTesting[i].symbol}) - bankGood-${idx}_Max -- trend: ${trend}`);
					stockGetEl('bankGood-'+idx+'_Max').click();

				}	

				// sell all
				if(trend<0 && amount>0 && price >20){
					// console.log(`   - selling: ${i} (${xTesting[i].symbol})- bankGood-${idx}_Max' -- trend: ${trend}`);
					stockGetEl('bankGood-'+idx+'_-All').click();			
				}
				// else{console.log(`   - not selling ${i}`);}

		}

		idx++;
  }
  	// dropdowns to change the buying/lookback settings
	var dropdown = '<select name="" onchange="CHANGE">';
	var isSelected = '';
	for(var i=1;i<=10;i++){
		isSelected = '';
		if(window.stockTrackerActionMin == i){
			isSelected = ' selected';
		}
		dropdown = dropdown +`<option${isSelected}>${i}</option>`;
	}
	var dropdown = dropdown + '</select>';
	var form = `<form>stock data lookback:  ${dropdown.replace(/CHANGE/,"window.stockTrackerActionMin=parseInt(this.value);")}</form>`;
	var stockChanger = `<div>${form}</div>`;

	// build (if needed) the box for the stats
	if(!document.getElementById('xStockMarketControl')){
		xTestingStockMarket = document.createElement('div');
		xTestingStockMarket.id='xStockMarketControl';
		// positioning to avoid being near scrollbars if zoomed in/out
		// background colour of blue is simply because it stands out
		xTestingStockMarket.style="position:absolute;bottom:200px;left:15px;border:1px solid red;z-index:1000000000000;padding:4px;background-color:blue";
		document.body.appendChild(xTestingStockMarket);
	}  

	// get a reference to the built object
	xTestingStockMarket = document.getElementById('xStockMarketControl');
	xTestingStockMarket.innerHTML = stockChanger;	
}

var stockGetEl = function(el){
	if(document && document.getElementById && document.getElementById(el)){return document.getElementById(el);}
	else{return false;}
}

// buy stock below $5 automatically and update ticker every 2 seconds
var StockmarketAutobuy = setInterval(StockmarketBuyBelow,2000,5);
// auto click on santa/others as needed
var SpecialClicker = setInterval(BuySpecials,2000);


// run for the first time to allow UI and buttons
Stockmarket();
stockTracker();

// setup polling of stockdata
if(stockTrackerTracking){clearInterval(stockTrackerTracking);}
var stockTrackerTracking = setInterval(stockTracker,60*1000);

// set 10 as the buying default
if(stockGetEl('storeBulk10')){stockGetEl('storeBulk10').click();}

var getElClass = function(el){return document.getElementsByClassName(el);};

var ClickThoseCookiesNow = function(){
	var getElClass = function(el){return document.getElementsByClassName(el);};
	var golden = getElClass('shimmer');
	// console.log('clicking check');
	if(golden && golden.length>0){
		// console.log('['+(new Date().toLocaleString())+'] attempting to click these '+golden.length+' cookies');
		for (var i in golden){
			if(!golden.hasOwnProperty(i)){continue;}
			else{golden[i].click();}
		}
	}
};

// I want golden cookies clicked
if(ClickThoseCookies){clearInterval(ClickThoseCookies);}
// Autoclick golden cookies (all of them)
var ClickThoseCookies = setInterval(ClickThoseCookiesNow,100);
