// 테스트 사이트: 박스 상세는 ko en 만 굽는다. 다른 언어 박스 상세는 같은 언어 gotit.gg 로(PO 11-29 10:15). lead
(function(){var m=location.pathname.match(/^\/voila\-test\-aresjoo\/(bn|de|es|fr|ha|hi|id|ja|mr|pcm|pt|ru|sw|ta|te|tl|tr|vi|zh)\/box\/([^\/]+)\/?$/);if(m)location.replace('https://gotit.gg/'+m[1]+'/box/'+m[2]+'/'+location.search+location.hash);})();
