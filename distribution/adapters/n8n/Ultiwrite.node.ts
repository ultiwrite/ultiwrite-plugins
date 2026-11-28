import { NodeOperationError } from 'n8n-workflow';
import type { IExecuteFunctions, IDataObject, INodeExecutionData, INodeType, INodeTypeDescription, NodeConnectionType } from 'n8n-workflow';
const BASE = 'https://dwsoffshorepartners.com/api/v1';
const id = (node: ReturnType<IExecuteFunctions['getNode']>, value: unknown): string => {
 if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{1,80}$/.test(value)) throw new NodeOperationError(node, 'Invalid Ultiwrite identifier.');
 return value;
};
function reportReleasePath(node: ReturnType<IExecuteFunctions['getNode']>, limit: number, cursor: unknown, since: unknown): string {
 if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new NodeOperationError(node, 'Invalid release page size.');
 const query = new URLSearchParams({ limit: String(limit) });
 if (cursor !== '') {
  if (typeof cursor !== 'string' || cursor.length > 2000) throw new NodeOperationError(node, 'Use the release cursor returned on the previous page.');
  query.set('cursor', cursor);
 }
 if (since !== '') {
  if (typeof since !== 'string' || !Number.isFinite(Date.parse(since)) || new Date(since).toISOString() !== since) throw new NodeOperationError(node, 'Enter a UTC timestamp with milliseconds for Released Since.');
  query.set('since', since);
 }
 return '/report-releases?' + query.toString();
}
export class Ultiwrite implements INodeType {
 description: INodeTypeDescription = {
  displayName:'Ultiwrite',name:'ultiwrite',group:['transform'],version:1,
  icon:{light:'file:ultiwrite.svg',dark:'file:ultiwrite.svg'},subtitle:'={{$parameter["operation"]}}',usableAsTool:true,
  description:'Asymmetric diligence and investigative intelligence: secure evidence intake and saved investigation results',
  defaults:{name:'Ultiwrite'},inputs:['main' as NodeConnectionType],outputs:['main' as NodeConnectionType],
  credentials:[{name:'ultiwriteApi',required:true}],
  properties:[
   {displayName:'Resource',name:'resource',type:'options',noDataExpression:true,default:'account',options:[
    {name:'Account',value:'account'},
    {name:'Investigation',value:'investigation'},
    {name:'Report',value:'report'},
   ]},
   {displayName:'Operation',name:'operation',type:'options',noDataExpression:true,default:'account',displayOptions:{show:{resource:['account']}},options:[
    {name:'Get',value:'account',action:'Get the authorized account'},
    {name:'Get Usage',value:'usage',action:'Get account usage'},
   ]},
   {displayName:'Operation',name:'operation',type:'options',noDataExpression:true,default:'listCases',displayOptions:{show:{resource:['investigation']}},options:[
    {name:'Continue Saved Case',value:'continueCase',action:'Continue a saved case'},
    {name:'Create Secure Upload Link',value:'createUploadLink',action:'Create a secure upload link'},
    {name:'Get Case',value:'getCase',action:'Get case status'},
    {name:'Get Decision Brief',value:'getBrief',action:'Get a saved decision brief'},
    {name:'List Cases Page',value:'listCases',action:'List a page of cases'},
   ]},
   {displayName:'Operation',name:'operation',type:'options',noDataExpression:true,default:'getExport',displayOptions:{show:{resource:['report']}},options:[
    {name:'Get Decision Brief',value:'getReportBrief',action:'Get a released report decision brief'},
    {name:'Get Report Delivery Options',value:'getExport',action:'Get report delivery options'},
    {name:'List Releases Page',value:'listReportReleases',action:'List a page of report releases'},
   ]},
   {displayName:'Case ID',name:'caseId',type:'string',default:'',required:true,displayOptions:{show:{operation:['getCase','getBrief','continueCase']}},description:'Identifier returned by this account. Continue only when the saved case offers a continuation.'},
   {displayName:'Report ID',name:'reportId',type:'string',default:'',required:true,displayOptions:{show:{operation:['getExport','getReportBrief']}},description:'Identifier from a saved case or the report releases page'},
   {displayName:'Cursor',name:'cursor',type:'string',default:'',displayOptions:{show:{operation:['listCases']}},description:'Use the returned nextCursor. A page is not the entire case list.'},
   {displayName:'Page Size',name:'pageSize',type:'number',default:10,description:'Maximum results per page',typeOptions:{minValue:1,maxValue:20},displayOptions:{show:{operation:['listCases']}}},
   {displayName:'Release Page Size',name:'releasePageSize',type:'number',default:20,description:'Maximum candidates to inspect on this page',typeOptions:{minValue:1,maxValue:100},displayOptions:{show:{operation:['listReportReleases']}}},
   {displayName:'Release Cursor',name:'releaseCursor',type:'string',default:'',displayOptions:{show:{operation:['listReportReleases']}},description:'Use nextCursor exactly as returned, even when the previous page had no events'},
   {displayName:'Released Since',name:'releasedSince',type:'string',default:'',placeholder:'2026-01-01T00:00:00.000Z',displayOptions:{show:{operation:['listReportReleases']}},description:'Optional inclusive UTC timestamp with milliseconds. Keep it the same for every page of a poll.'},
   {displayName:'Request Document Forensics',name:'documentForensics',type:'boolean',default:false,displayOptions:{show:{operation:['createUploadLink']}},description:'Whether to request the optional document-forensics examination; account entitlements still apply'},
  ],
 };
 async execute(this:IExecuteFunctions):Promise<INodeExecutionData[][]> {
  const output:INodeExecutionData[]=[];
  const node=this.getNode();
  for(let i=0;i<this.getInputData().length;i++) {
   try {
    const op=this.getNodeParameter('operation',i) as string;
    let path:string; let method:'GET'|'POST'='GET';let body:IDataObject|undefined;
    switch(op) {
     case 'account':path='/me';break;
     case 'usage':path='/usage';break;
     case 'listCases': {
      const limit=Number(this.getNodeParameter('pageSize',i,this.getNodeParameter('limit',i,10)));if(!Number.isInteger(limit)||limit<1||limit>20)throw new NodeOperationError(node, 'Invalid limit.');
      path='/cases?limit='+limit;const cursor=this.getNodeParameter('cursor',i,'');if(cursor)path+='&cursor='+id(node,cursor);break;
     }
     case 'getCase':case 'getBrief':case 'continueCase':path='/cases/'+id(node,this.getNodeParameter('caseId',i))+(op==='getBrief'?'/brief':op==='continueCase'?'/continue':'');if(op==='continueCase')method='POST';break;
     case 'getExport':path='/reports/'+id(node,this.getNodeParameter('reportId',i))+'/export';break;
     case 'getReportBrief':path='/reports/'+id(node,this.getNodeParameter('reportId',i))+'/brief';break;
     case 'listReportReleases':
      path=reportReleasePath(node,Number(this.getNodeParameter('releasePageSize',i,20)),this.getNodeParameter('releaseCursor',i,''),this.getNodeParameter('releasedSince',i,''));
      break;
     case 'createUploadLink': {
      const choice=this.getNodeParameter('documentForensics',i,false);if(typeof choice!=='boolean')throw new NodeOperationError(node, 'Invalid forensics choice.');
      path='/upload-links';method='POST';body={documentForensics:choice};break;
     }
     default:throw new NodeOperationError(node, 'Unsupported operation.');
    }
    const data=await this.helpers.httpRequestWithAuthentication.call(this,'ultiwriteApi',{url:BASE+path,method,headers:{Accept:'application/json'},json:true,disableFollowRedirect:true,timeout:op==='continueCase'?310000:20000,...(body?{body}:{})});
    if(!data||Array.isArray(data)||typeof data!=='object')throw new NodeOperationError(node, 'Unexpected response.');
    output.push({json:data as IDataObject,pairedItem:{item:i}});
   } catch {
    const message='Ultiwrite request failed. Check API approval, quota and the saved case before retrying. No completed report is established by this error.';
    if(this.continueOnFail())output.push({json:{error:message},pairedItem:{item:i}});else throw new NodeOperationError(node, message, { itemIndex:i });
   }
  }
  return [output];
 }
}
