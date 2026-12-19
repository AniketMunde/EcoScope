import { test,expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { mkdirSync } from 'node:fs';
const shots='docs/screenshots/phase5';mkdirSync(shots,{recursive:true});
const question=/Does biodiversity protect freshwater ecosystems/;
const overview=async(page:any)=>{await page.getByRole('navigation',{name:'Primary navigation'}).getByRole('link',{name:/Overview/}).click();await expect(page.locator('h1')).toHaveText(question);};
test.afterEach(async({page})=>{expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'document reflows without horizontal overflow').toBe(true);});

test('default scientific question, definitions, contribution and four findings are accessible',async({page},info)=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('');await expect(page.locator('h1')).toHaveText(question);
 await expect(page.getByText('The same hypothesis can become different scientific questions.',{exact:true})).toBeVisible();
 await expect(page.locator('.story-hypothesis')).toBeVisible();expect(await page.locator('.story-hypothesis').evaluate(el=>el.closest('details')===null)).toBe(true);
 if(info.project.name==='mobile')for(const el of [page.locator('h1'),page.locator('.story-lead'),page.getByRole('button',{name:'Read the four findings',exact:true})])expect(await el.evaluate(node=>node.getBoundingClientRect().bottom<=innerHeight),'question, insight and primary action fit the first mobile screen').toBe(true);
 await page.screenshot({path:`${shots}/overview-${info.project.name}.png`});
 await page.getByRole('button',{name:'Read the four findings',exact:true}).click();await expect(page.locator('#story-findings')).toBeFocused();
 await expect(page.getByRole('heading',{name:'Four findings. Four reasons to inspect the question.'})).toBeVisible();
 await expect(page.locator('#story-findings')).toContainText('4/8');await expect(page.locator('#story-findings')).toContainText('0/16');
 await expect(page.locator('#story-findings')).toContainText('+0.24');await expect(page.locator('#story-findings')).toContainText('−0.15');
 await expect(page.getByRole('heading',{name:'Nutrient context modifies the reported relationship.',exact:true})).toBeVisible();await expect(page.locator('.story-nutrient-schematic')).toContainText('No fitted predictions, observed nutrient values, effect magnitudes or intervention forecast.');
 await expect(page.getByRole('heading',{name:'How EcoScope works',exact:true})).toBeVisible();expect(errors).toEqual([]);
 if(info.project.name==='desktop'){await page.locator('#story-findings').screenshot({path:`${shots}/findings.png`});await page.locator('#story-method').screenshot({path:`${shots}/method.png`});await page.locator('#story-synthesis').screenshot({path:`${shots}/synthesis.png`});}
});
test('Overview finding opens the preserved default comparison and returns to the story',async({page},info)=>{
 await page.goto('');await page.getByRole('button',{name:'Compare these outcomes',exact:true}).click();
 await expect(page.getByRole('article',{name:'Evidence A'})).toContainText('+0.24');await expect(page.getByRole('article',{name:'Evidence B'})).toContainText('−0.15');
 if(info.project.name==='desktop')await page.locator('.evidence-lanes').screenshot({path:`${shots}/comparison.png`});
 await page.getByRole('button',{name:'Source A',exact:false}).click();await expect(page.getByRole('dialog')).toContainText('R_native_quadrat');
 const notebook=page.getByRole('dialog');await expect(notebook.getByText('Candidate annotation, with AI assistance.',{exact:true})).toBeVisible();await expect(notebook.getByText(/Recorded verification method: Accepted Phase 0/)).not.toBeVisible();await notebook.getByText('Technical source identifier & original check record',{exact:true}).click();await expect(notebook.getByText(/Recorded verification method: Accepted Phase 0/)).toBeVisible();
 const link=page.url();await page.reload();await expect(page.getByRole('dialog')).toContainText('86');expect(page.url()).toBe(link);
 await expect(page.locator('h1')).toContainText('What, precisely');if(info.project.name==='desktop')await page.screenshot({path:`${shots}/source.png`});
 await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);await overview(page);
});
test('each featured finding has an exact publication source and focus returns',async({page})=>{
 await page.goto('');for(const name of ['Inspect establishment source','Inspect richness source','Inspect biomass source','Inspect performance source','Inspect interaction source']){
  const trigger=page.getByRole('button',{name,exact:false});await trigger.click();const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await expect(dialog).toContainText('PDF page (1-based)');await expect(dialog.getByRole('link',{name:/DOI:/})).toBeVisible();await page.keyboard.press('Escape');await expect(trigger).toBeFocused();
 }
});
test('study selection, functional prism, Atlas and concept matrix remain available',async({page},info)=>{
 await page.goto('');await page.getByRole('button',{name:/Inspect Dzialowski et al.*evidence/}).click();await expect(page).toHaveURL(/study=P01/);await expect(page.getByRole('heading',{name:'Scientific Evidence Atlas',exact:true})).toBeVisible();
 await expect(page.locator('.atlas-workspace')).toBeVisible();if(info.project.name==='desktop')await page.locator('.atlas-workspace').screenshot({path:`${shots}/atlas.png`});else await page.locator('.atlas-workspace').screenshot({path:`${shots}/exploration-mobile.png`});
 await page.getByRole('button',{name:'Concept coverage',exact:true}).click();await expect(page.locator('main')).toContainText('Concept Coverage Matrix');
 await page.keyboard.press('Tab');expect(await page.evaluate(()=>document.activeElement?.tagName)).not.toBe('BODY');
 await overview(page);await page.getByText('Choose a study pathway with the hypothesis prism',{exact:true}).click();await page.getByRole('button',{name:/Tian et al.*macroecology/}).click();await expect(page).toHaveURL(/study=P03/);await expect(page.locator('h1')).toContainText('One hypothesis');
});
test('Tian concept contrast preserves unknown coefficients and distinct constructs',async({page})=>{
 await page.goto('');await expect(page.locator('.story-directions')).toBeVisible();await expect(page.locator('#finding-concepts').locator('..')).toContainText('Positive association');await expect(page.locator('#finding-concepts').locator('..')).toContainText('Negative association');
 await page.getByText('Exact values, limitations and Tian sources',{exact:true}).click();await expect(page.getByText('Exact GLMM coefficients are not verified and remain unavailable.',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Compare Tian concepts',exact:true}).click();await expect(page).toHaveURL(/EV-P03-native-occurrence/);await expect(page.getByRole('article',{name:'Evidence B'})).toContainText('SES.MNND');
});
test('experimental, educational and regional laboratories preserve their boundaries',async({page},info)=>{
 await page.goto('');await page.getByRole('button',{name:'Open Experimental Laboratory',exact:true}).click();await expect(page).toHaveURL(/study=P01/);await expect(page.locator('main')).toContainText('4/8');await overview(page);
 await page.getByRole('button',{name:'Open Environmental Context Lens',exact:true}).click();await expect(page).toHaveURL(/EV-P02-M4-interaction/);await expect(page.locator('main')).toContainText('Educational algebra');
 const numeric=page.locator('input[type=number]');await expect(numeric).toBeVisible();await numeric.fill('0.5');await numeric.press('Tab');await expect(page).toHaveURL(/z=0.5/);
 await numeric.scrollIntoViewIfNeeded();if(info.project.name==='desktop')await page.screenshot({path:`${shots}/context.png`});
 await page.goto('#/context?study=P03');await expect(page.locator('main')).toContainText('Global');await page.goto('#/context?study=P03&contextView=inference');await expect(page.locator('main')).toContainText('Covariance');
});
test('synthesis claims expose sources and the candidate pipeline is explicit',async({page})=>{
 await page.goto('');const synthesis=page.locator('#story-synthesis');await expect(synthesis).toContainText('Candidate synthesis');
 const disclosures=synthesis.getByText('Inspect the evidence behind this synthesis',{exact:true});for(let i=0;i<await disclosures.count();i++){await disclosures.nth(i).click();const article=synthesis.locator('article').nth(i);await article.getByRole('button').first().click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');}
 await expect(page.locator('#story-method')).toContainText('ChatGPT and Codex');await expect(page.locator('#story-method')).toContainText('No LLM runs in the application');await expect(page.locator('.story-pipeline li')).toHaveCount(8);
});
test('optional scientific trail exits and resumes without gating the Overview',async({page})=>{
 await page.goto('');await page.getByRole('button',{name:/Research trail|^Trail$/}).click();const trail=page.getByRole('complementary',{name:'Optional research narrative'});await expect(trail).toContainText('The question before the coefficients');
 await page.getByRole('button',{name:'Continue the research trail'}).click();await expect(page).toHaveURL(/trail=2/);await page.getByRole('button',{name:'Exit research trail',exact:true}).click();await expect(trail).toHaveCount(0);
 await page.getByRole('button',{name:/Research trail|^Trail$/}).click();await expect(page).toHaveURL(/trail=2/);await page.getByRole('button',{name:'Return to Overview',exact:true}).click();await expect(page.locator('h1')).toHaveText(question);
});
test('keyboard entry, visible focus, source dialog and reduced motion work',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('');await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Skip to research workspace'})).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('main')).toBeFocused();await page.keyboard.press('Tab');await expect(page.getByRole('button',{name:'Read the four findings',exact:true})).toBeFocused();
 expect(await page.getByRole('button',{name:'Read the four findings',exact:true}).evaluate(el=>getComputedStyle(el).outlineStyle)).not.toBe('none');
 expect(await page.evaluate(()=>getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
 await page.getByRole('button',{name:'Inspect richness source',exact:false}).click();await expect(page.getByRole('button',{name:'Close source inspector'})).toBeFocused();await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Inspect richness source',exact:false})).toBeFocused();
});
test('light/dark accessibility checks and text reflow',async({page},info)=>{
 await page.goto('');for(const theme of ['light','dark']){
  if(theme==='dark')await page.getByRole('button',{name:'Switch to dark theme'}).click();
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(result.violations).toEqual([]);
  if(theme==='dark'&&info.project.name==='desktop')await page.screenshot({path:`${shots}/overview-dark.png`});
 }
 await page.setViewportSize({width:320,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.setViewportSize({width:1440,height:1000});await page.evaluate(()=>{document.documentElement.style.fontSize='32px';document.body.style.fontSize='1rem';});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
