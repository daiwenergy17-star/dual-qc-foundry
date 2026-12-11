import {describe,expect,it} from "vitest";
import {getCategoryMenuOptions,storefrontCategories} from "../src/lib/storefront-navigation";
describe("dedicated storefront navigation",()=>{
 it("defines exactly five categories",()=>{expect(storefrontCategories.map((item)=>item.id)).toEqual(["services","estimator","queue","cases","proof"]);});
 it("excludes active category and places home last",()=>{for(const active of storefrontCategories){const options=getCategoryMenuOptions(active.id);expect(options).toHaveLength(5);expect(options.some((item)=>item.id===active.id)).toBe(false);expect(options.slice(0,4).every((item)=>item.id!=="home")).toBe(true);expect(options[4]).toEqual({id:"home",label:"หน้าหลัก"});}});
});
