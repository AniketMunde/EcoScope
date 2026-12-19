import {test,expect} from '@playwright/test';
import {knowledge as kb} from '../../src/data/knowledge';
import {publicationAccess} from '../../src/data/publication-access';
const shots='docs/screenshots/publication-access';
test('Publication access leaves the existing Fan comparison and educational Context Lens functional',async({page})=>{
 await page.goto('');await page.getByRole('button',{name:'Compare these outcomes',exact:true}).click();await expect(page.getByRole('article',{name:'Evidence A'})).toContainText('+0.24');await expect(page.getByRole('article',{name:'Evidence B'})).toContainText('−0.15');
 await page.getByRole('navigation',{name:'Primary navigation'}).getByRole('link',{name:/Overview/}).click();await page.getByRole('button',{name:'Open Environmental Context Lens',exact:true}).click();await page.getByLabel('Numeric hypothetical coordinate z',{exact:true}).fill('0.5');await expect(page.getByRole('status',{name:'Illustrative slope result'})).toContainText('0.010');await page.reload();await expect(page.getByLabel('Numeric hypothetical coordinate z',{exact:true})).toHaveValue('0.5');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('Publication Library retains all five destinations, correct identities and on-demand external access',async({page},info)=>{
 const external:string[]=[];page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:4173/'))external.push(r.url());});
 await page.goto('');await expect(page.locator('h1')).toContainText('Does biodiversity protect');expect(external).toEqual([]);
 const nav=page.getByRole('navigation',{name:'Primary navigation'});expect(await nav.getByRole('link').count()).toBe(5);
 for(const route of ['Observe','Compare','Context','Sources']){await nav.getByRole('link',{name:new RegExp(route)}).click();await expect(page.locator('h1')).toBeVisible();}
 const library=page.getByRole('region',{name:'Three publications. Three freshwater perspectives.'});await expect(library).toBeVisible();
 for(const p of kb.publications){const card=library.getByRole('article',{name:new RegExp(p.authors[0]!.split(' ').at(-1)!)});await expect(card.getByRole('heading',{name:p.title,exact:true})).toBeVisible();const link=card.getByRole('link',{name:/Read original paper/});await expect(link).toHaveAttribute('href',publicationAccess(p.id)!.url);await expect(link).toHaveAttribute('target','_blank');await expect(link).toHaveAttribute('rel','noopener noreferrer');await expect(card.getByRole('link',{name:/DOI:/})).toHaveAttribute('href','https://doi.org/'+p.doi);}
 await expect(library).toContainText('External author-hosted PDF');await expect(library).toContainText('Publisher-hosted full text');await expect(library).toContainText('Publisher-hosted PDF');expect(external).toEqual([]);
 await library.screenshot({path:`${shots}/${info.project.name==='desktop'?'library-desktop':'library-mobile'}.png`});
 await page.getByRole('button',{name:'Source integrity',exact:true}).click();await expect(page.locator('main')).toContainText('Thirteen issues.');await page.reload();await expect(page.getByRole('button',{name:'D07',exact:true})).toBeVisible();
 for(const path of ['Research/publications/Dzialowski_etal_2007.pdf','.env','audit/phase4/summary.json','publications/P02_Fan_2025.pdf'])expect((await page.request.get('http://127.0.0.1:4173/ecoscope/'+path)).status()).toBe(404);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('Source Notebook resolves each publication and preserves historical references and PDF page indices',async({page},info)=>{
 for(const p of kb.publications){const s=kb.sourceLocations.find(s=>s.publicationId===p.id&&(p.id!=='P01'||s.pdfPage===5))!;
  await page.goto('#/sources?source='+s.id);const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();const link=dialog.getByRole('link',{name:/^Read original publication/});await expect(link).toHaveAttribute('href',publicationAccess(p.id)!.url);await page.keyboard.press('Tab');await expect(dialog.getByRole('link',{name:/DOI:/})).toBeFocused();await page.keyboard.press('Tab');await expect(link).toBeFocused();
  if(p.id==='P01'){await expect(dialog.getByRole('link',{name:/Open PDF at referenced page/})).toHaveAttribute('href',publicationAccess(p.id)!.url+'#page=5');await expect(dialog).toContainText('261');if(info.project.name==='desktop'){await expect(page.locator('h1')).toContainText('Follow the claim');await page.screenshot({path:`${shots}/source-notebook.png`});}}else await expect(dialog.getByRole('link',{name:/Open PDF at referenced page/})).toHaveCount(0);
  const deepLink=page.url();await page.reload();await expect(link).toHaveAttribute('href',publicationAccess(p.id)!.url);expect(page.url()).toBe(deepLink);await page.keyboard.press('Escape');
 }
 const historical=kb.sourceLocations.find(s=>!s.publicationId&&kb.sourceArtifacts.find(a=>a.id===s.artifactId)?.publicUrl.value)!;
 await page.goto('#/sources?source='+historical.id);const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();await expect(dialog.getByRole('link',{name:/Read original publication|Open PDF at referenced page/})).toHaveCount(0);await expect(dialog.getByRole('link',{name:/Open public reference/})).toHaveAttribute('href',kb.sourceArtifacts.find(a=>a.id===historical.artifactId)!.publicUrl.value!);
 for(const artifactId of ['ART-WB01','ART-HI01']){const source=kb.sourceLocations.find(s=>s.artifactId===artifactId)!;await page.goto('#/sources?source='+source.id);await expect(dialog).toBeVisible();await expect(dialog.getByRole('link',{name:/Read original publication|Open PDF at referenced page/})).toHaveCount(0);await expect(dialog.getByRole('link',{name:/Hi Knowledge project reference/})).toHaveAttribute('href','https://www.hi-knowledge.org/');await expect(dialog).toContainText('exact public URL');}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
