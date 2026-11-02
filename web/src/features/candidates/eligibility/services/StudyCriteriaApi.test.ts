import { afterEach, describe, expect, it, vi } from "vitest";
import { listStudyCriteria } from "./StudyCriteriaApi";
afterEach(()=>vi.unstubAllGlobals());
describe("#3621 — consulta RF05 real",()=>{
 it("consulta endpoint correto, com JWT, sem criar avaliações", async()=>{
   const fetchMock=vi.fn().mockResolvedValue({ok:true,status:200,json:async()=>[{id:"c1",studyId:"s1",type:"INCLUSAO",description:"Teste",order:1}]});
   vi.stubGlobal("fetch",fetchMock);
   const criteria=await listStudyCriteria("token-teste","s1");
   expect(criteria).toHaveLength(1);
   const [url,options]=fetchMock.mock.calls[0];
   expect(url).toContain("/api/studies/s1/criteria");
   expect(options.method).toBe("GET");
   expect(options.headers.Authorization).toBe("Bearer token-teste");
 });
});
